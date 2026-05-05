/**
 * Utilitário para impressora térmica Elgin i9 via WebUSB
 * Usa ESC-POS para formatação
 */

interface PrinterConfig {
  vendorId: number;
  productId: number;
}

// Configuração padrão para Elgin i9
const ELGIN_I9_CONFIG: PrinterConfig = {
  vendorId: 0x0525, // Elgin vendor ID
  productId: 0xa4a0, // Elgin i9 product ID
};

export class ElginPrinter {
  private device: any | null = null;
  private config: PrinterConfig;

  constructor(config: Partial<PrinterConfig> = {}) {
    this.config = { ...ELGIN_I9_CONFIG, ...config };
  }

  /**
   * Conecta à impressora Elgin i9
   */
  async connect(): Promise<boolean> {
    try {
      const devices = await (navigator as any).usb.getDevices();
      
      // Procura por dispositivo já conectado
      this.device = devices.find(
        (d: any) => d.vendorId === this.config.vendorId && d.productId === this.config.productId
      );

      // Se não encontrou, solicita ao usuário
      if (!this.device) {
        this.device = await (navigator as any).usb.requestDevice({
          filters: [
            {
              vendorId: this.config.vendorId,
              productId: this.config.productId,
            },
          ],
        });
      }

      if (!this.device) return false;

      // Abre a conexão
      if (!this.device.opened) {
        await this.device.open();
      }

      // Configura a interface
      if (this.device.configuration === null) {
        await this.device.selectConfiguration(1);
      }

      // Reclama a interface
      await this.device.claimInterface(0);

      return true;
    } catch (error) {
      console.error("Erro ao conectar impressora:", error);
      return false;
    }
  }

  /**
   * Desconecta da impressora
   */
  async disconnect(): Promise<void> {
    if (this.device && this.device.opened) {
      try {
        await this.device.releaseInterface(0);
        await this.device.close();
        this.device = null;
      } catch (error) {
        console.error("Erro ao desconectar:", error);
      }
    }
  }

  /**
   * Envia dados para impressora
   */
  private async sendData(data: Uint8Array): Promise<boolean> {
    if (!this.device || !this.device.opened) {
      console.error("Impressora não conectada");
      return false;
    }

    try {
      await this.device.transferOut(1, data);
      return true;
    } catch (error) {
      console.error("Erro ao enviar dados:", error);
      return false;
    }
  }

  /**
   * Gera buffer ESC-POS para o comprovante
   */
  private generateESCPOS(
    clinicLogoBase64: string,
    ticketNumber: string,
    ticketType: string,
    date: string,
    time: string
  ): Uint8Array {
    const buffer: number[] = [];

    // Reset da impressora
    buffer.push(0x1b, 0x40);

    // Centraliza
    buffer.push(0x1b, 0x61, 0x01);

    // Aumenta fonte
    buffer.push(0x1b, 0x21, 0x08);

    // Logo da clínica (se disponível)
    if (clinicLogoBase64) {
      try {
        const logoBytes = this.base64ToBytes(clinicLogoBase64);
        buffer.push(...logoBytes);
      } catch (e) {
        console.warn("Não foi possível adicionar logo");
      }
    }

    // Linha divisória
    buffer.push(...this.generateLine());

    // Número da senha (grande)
    buffer.push(0x1b, 0x21, 0x30); // Fonte grande
    const ticketBytes = this.stringToBytes(ticketNumber);
    buffer.push(...ticketBytes);
    buffer.push(0x0a); // Nova linha

    // Tipo de senha
    buffer.push(0x1b, 0x21, 0x08); // Fonte normal
    const typeBytes = this.stringToBytes(ticketType);
    buffer.push(...typeBytes);
    buffer.push(0x0a);

    // Linha divisória
    buffer.push(...this.generateLine());

    // Data e hora
    buffer.push(0x1b, 0x61, 0x00); // Alinha à esquerda
    const dateBytes = this.stringToBytes(`Data: ${date}`);
    buffer.push(...dateBytes);
    buffer.push(0x0a);

    const timeBytes = this.stringToBytes(`Hora: ${time}`);
    buffer.push(...timeBytes);
    buffer.push(0x0a);

    // Mensagem final
    buffer.push(0x1b, 0x61, 0x01); // Centraliza
    const msgBytes = this.stringToBytes("Aguarde ser chamado");
    buffer.push(...msgBytes);
    buffer.push(0x0a, 0x0a);

    // Corta papel
    buffer.push(0x1b, 0x69);

    return new Uint8Array(buffer);
  }

  /**
   * Gera linha divisória
   */
  private generateLine(): number[] {
    const line = "-".repeat(32);
    return this.stringToBytes(line);
  }

  /**
   * Converte string para bytes UTF-8
   */
  private stringToBytes(str: string): number[] {
    const encoder = new TextEncoder();
    return Array.from(encoder.encode(str));
  }

  /**
   * Converte base64 para bytes
   */
  private base64ToBytes(base64: string): number[] {
    const binaryString = atob(base64);
    const bytes: number[] = [];
    for (let i = 0; i < binaryString.length; i++) {
      bytes.push(binaryString.charCodeAt(i));
    }
    return bytes;
  }

  /**
   * Imprime comprovante de senha
   */
  async printTicket(
    clinicLogoBase64: string,
    ticketNumber: string,
    ticketType: string,
    date: string,
    time: string
  ): Promise<boolean> {
    try {
      // Conecta se necessário
      if (!this.device || !this.device.opened) {
        const connected = await this.connect();
        if (!connected) {
          console.error("Não foi possível conectar à impressora");
          return false;
        }
      }

      // Gera ESC-POS
      const escposData = this.generateESCPOS(
        clinicLogoBase64,
        ticketNumber,
        ticketType,
        date,
        time
      );

      // Envia para impressora
      const sent = await this.sendData(escposData);

      if (sent) {
        console.log("Comprovante impresso com sucesso");
      }

      return sent;
    } catch (error) {
      console.error("Erro ao imprimir:", error);
      return false;
    }
  }

  /**
   * Verifica se WebUSB está disponível
   */
  static isWebUSBAvailable(): boolean {
    return !!(navigator as any).usb;
  }

  /**
   * Lista dispositivos conectados
   */
  async listDevices(): Promise<any[]> {
    try {
      return await (navigator as any).usb.getDevices();
    } catch (error) {
      console.error("Erro ao listar dispositivos:", error);
      return [];
    }
  }
}
