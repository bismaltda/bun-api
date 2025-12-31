import { Context } from 'hono';
import { SalesGroupPneubrasService } from '../services/sales-group-pneubras.service';

export class SalesGroupPneubrasController {
  private service: SalesGroupPneubrasService;

  constructor() {
    this.service = new SalesGroupPneubrasService();
  }

  getDaily = async (c: Context) => {
    try {
      const data = await this.service.getDailyMetrics();
      return c.json({ success: true, data });
    } catch (error: any) {
      return c.json({ success: false, message: 'Erro ao buscar dados diários', error: error.message }, 500);
    }
  }

  getMonthly = async (c: Context) => {
    try {
      const data = await this.service.getMonthlyMetrics();
      return c.json({ success: true, data });
    } catch (error: any) {
      return c.json({ success: false, message: 'Erro ao buscar dados mensais', error: error.message }, 500);
    }
  }

  getAnnual = async (c: Context) => {
    try {
      const data = await this.service.getAnnualMetrics();
      return c.json({ success: true, data });
    } catch (error: any) {
      return c.json({ success: false, message: 'Erro ao buscar dados anuais', error: error.message }, 500);
    }
  }
}
