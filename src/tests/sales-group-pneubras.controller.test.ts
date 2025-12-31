import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SalesGroupPneubrasController } from '../controllers/sales-group-pneubras.controller';
import { SalesGroupPneubrasService } from '../services/sales-group-pneubras.service';
import { Context } from 'hono';

vi.mock('../services/sales-group-pneubras.service');

describe('SalesGroupPneubrasController (Unit)', () => {
  let controller: SalesGroupPneubrasController;
  let mockContext: Context;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new SalesGroupPneubrasController();
    mockContext = {
      json: vi.fn(),
    } as unknown as Context;
  });

  // Teste Daily
  it('getDaily: deve retornar 200 com dados', async () => {
    const mockData = { VLRBRUTO: 100, VLRMETA: 50 };
    vi.mocked(SalesGroupPneubrasService.prototype.getDailyMetrics).mockResolvedValue(mockData);

    await controller.getDaily(mockContext);

    expect(mockContext.json).toHaveBeenCalledWith({ success: true, data: mockData });
  });

  it('getDaily: deve retornar 500 ao falhar', async () => {
    vi.mocked(SalesGroupPneubrasService.prototype.getDailyMetrics).mockRejectedValue(new Error('Erro'));
    await controller.getDaily(mockContext);
    expect(mockContext.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }), 500);
  });

  // Teste Monthly
  it('getMonthly: deve retornar 200 com dados', async () => {
    const mockData = { VLRBRUTO: 1000, VLRMETA: 900, VLRTOTMAX: 1200 };
    vi.mocked(SalesGroupPneubrasService.prototype.getMonthlyMetrics).mockResolvedValue(mockData);

    await controller.getMonthly(mockContext);

    expect(mockContext.json).toHaveBeenCalledWith({ success: true, data: mockData });
  });

  // Teste Annual
  it('getAnnual: deve retornar 200 com dados', async () => {
    const mockData = { VLRBRUTO: 10000, VLRMETA: 8000, VLRPROJ: 12000, PERCPROJ: 110 };
    vi.mocked(SalesGroupPneubrasService.prototype.getAnnualMetrics).mockResolvedValue(mockData);

    await controller.getAnnual(mockContext);

    expect(mockContext.json).toHaveBeenCalledWith({ success: true, data: mockData });
  });
});
