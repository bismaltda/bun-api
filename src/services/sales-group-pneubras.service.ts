import { SalesGroupPneubrasRepository } from '../repositories/sales-group-pneubras.repository';

export class SalesGroupPneubrasService {
  private repository: SalesGroupPneubrasRepository;

  constructor() {
    this.repository = new SalesGroupPneubrasRepository();
  }

  async getDailyMetrics() {
    const rows = await this.repository.getDailyPerformance();

    if (!rows || rows.length === 0) {
      return { VLRBRUTO: 0, VLRMETA: 0 };
    }

    // Consolida as 3 linhas (PNB + PNBLUB + META) em um único objeto
    const consolidado = rows.reduce(
      (acc: any, curr: any) => {
        return {
          VLRBRUTO: acc.VLRBRUTO + (curr.VLRBRUTO || 0),
          VLRMETA: acc.VLRMETA + (curr.VLRMETA || 0),
        };
      },
      { VLRBRUTO: 0, VLRMETA: 0 }
    );

    return consolidado;
  }

  async getMonthlyMetrics() {
    const rows: any = await this.repository.getMonthlyPerformance();
    // Como a query já retorna uma linha consolidada, pegamos a primeira ou retornamos vazio
    if (!rows || rows.length === 0) {
      return { VLRBRUTO: 0, VLRMETA: 0, VLRTOTMAX: 0 };
    }
    return rows[0];
  }

  async getAnnualMetrics() {
    const rows: any = await this.repository.getAnnualPerformance();
    // Como a query já retorna uma linha consolidada
    if (!rows || rows.length === 0) {
      return { VLRBRUTO: 0, VLRMETA: 0, VLRPROJ: 0, PERCPROJ: 0 };
    }
    return rows[0];
  }
}
