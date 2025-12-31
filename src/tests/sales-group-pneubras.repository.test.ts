import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SalesGroupPneubrasRepository } from '../repositories/sales-group-pneubras.repository';
import { getConnection } from '../config/db';

vi.mock('../config/db', () => ({
  getConnection: vi.fn()
}));

describe('SalesGroupPneubrasRepository (Unit)', () => {
  let repository: SalesGroupPneubrasRepository;
  let mockConnection: any;

  beforeEach(() => {
    repository = new SalesGroupPneubrasRepository();
    mockConnection = {
      execute: vi.fn(),
      close: vi.fn(),
    };
    vi.mocked(getConnection).mockResolvedValue(mockConnection);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // Teste Daily
  it('Daily: deve executar query e fechar conexão', async () => {
    mockConnection.execute.mockResolvedValue({ rows: [] });
    await repository.getDailyPerformance();
    expect(getConnection).toHaveBeenCalled();
    expect(mockConnection.execute).toHaveBeenCalled();
    expect(mockConnection.close).toHaveBeenCalled();
  });

  // Teste Monthly
  it('Monthly: deve executar query e fechar conexão', async () => {
    mockConnection.execute.mockResolvedValue({ rows: [] });
    await repository.getMonthlyPerformance();
    expect(getConnection).toHaveBeenCalled();
    expect(mockConnection.execute).toHaveBeenCalled();
    expect(mockConnection.close).toHaveBeenCalled();
  });

  // Teste Annual
  it('Annual: deve executar query e fechar conexão', async () => {
    mockConnection.execute.mockResolvedValue({ rows: [] });
    await repository.getAnnualPerformance();
    expect(getConnection).toHaveBeenCalled();
    expect(mockConnection.execute).toHaveBeenCalled();
    expect(mockConnection.close).toHaveBeenCalled();
  });

  it('deve lançar erro e fechar conexão se falhar', async () => {
    mockConnection.execute.mockRejectedValue(new Error('Erro DB'));
    await expect(repository.getDailyPerformance()).rejects.toThrow('Erro DB');
    expect(mockConnection.close).toHaveBeenCalled();
  });
});
