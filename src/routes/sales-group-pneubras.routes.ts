import { Hono } from 'hono';
import { SalesGroupPneubrasController } from '../controllers/sales-group-pneubras.controller';

const salesGroupPneubrasRoutes = new Hono();
const controller = new SalesGroupPneubrasController();

salesGroupPneubrasRoutes.get('/daily', controller.getDaily);
salesGroupPneubrasRoutes.get('/monthly', controller.getMonthly);
salesGroupPneubrasRoutes.get('/annual', controller.getAnnual);

export { salesGroupPneubrasRoutes };
