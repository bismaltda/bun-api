import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SalesGroupPneubrasService } from '../services/sales-group-pneubras.service';
import { SalesGroupPneubrasRepository } from '../repositories/sales-group-pneubras.repository';

// Mock do Repositório
vi.mock('../repositories/sales-group-pneubras.repository');

describe('SalesGroupPneubrasService (Unit)', () => {
  let service: SalesGroupPneubrasService;
  
  beforeEach(() => {
    vi.clearAllMocks();
    service = new SalesGroupPneubrasService();
  });

  // Teste Daily
  it('Daily: deve consolidar array de 3 linhas em 1 objeto', async () => {
    const mockData = [
      { VLRBRUTO: 1000, VLRMETA: 500 },
      { VLRBRUTO: 200, VLRMETA: 0 },
      { VLRBRUTO: 0, VLRMETA: 300 }
    ];
    vi.mocked(SalesGroupPneubrasRepository.prototype.getDailyPerformance).mockResolvedValue(mockData);

    const result = await service.getDailyMetrics();

    expect(result).toEqual({ VLRBRUTO: 1200, VLRMETA: 800 });
  });

  // Teste Monthly
  it('Monthly: deve retornar a primeira linha do array', async () => {
    const mockData = [{ VLRBRUTO: 50000, VLRMETA: 40000, VLRTOTMAX: 45000 }];
    vi.mocked(SalesGroupPneubrasRepository.prototype.getMonthlyPerformance).mockResolvedValue(mockData);

    const result = await service.getMonthlyMetrics();

    expect(result).toEqual(mockData[0]);
  });

  it('Monthly: deve retornar zerado se vier vazio', async () => {
    vi.mocked(SalesGroupPneubrasRepository.prototype.getMonthlyPerformance).mockResolvedValue([]);
    const result = await service.getMonthlyMetrics();
    expect(result).toEqual({ VLRBRUTO: 0, VLRMETA: 0, VLRTOTMAX: 0 });
  });

  // Teste Annual
  it('Annual: deve retornar a primeira linha do array', async () => {
    const mockData = [{ VLRBRUTO: 600000, VLRMETA: 500000, VLRPROJ: 650000, PERCPROJ: 110 }];
    vi.mocked(SalesGroupPneubrasRepository.prototype.getAnnualPerformance).mockResolvedValue(mockData);

    const result = await service.getAnnualMetrics();

    expect(result).toEqual(mockData[0]);
  });
});
