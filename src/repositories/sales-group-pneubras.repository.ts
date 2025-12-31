import { getConnection } from '../config/db';

export class SalesGroupPneubrasRepository {
  
  // Query Diária (Já existente, com ajuste de nome)
  async getDailyPerformance() {
    let connection;
    try {
      connection = await getConnection();
      const sql = `
        SELECT 
            SUM(T.VLRBRUTO) AS VLRBRUTO 
            ,SUM(T.VLRMETA) AS VLRMETA 
        FROM ( 
            SELECT 
                SUM(PNB.VALORVENDALIQUIDA) AS VLRBRUTO 
                ,NVL((SELECT  SUM(NVL(MET.PREVREC,0)) AS VLRMETA 
                    FROM TGFMET MET 
                    INNER JOIN TSIEMP EMP1 ON (MET.CODEMP = EMP1.CODEMP) 
                    INNER JOIN TSICID CID ON (EMP1.CODCID = CID.CODCID) 
                    INNER JOIN TSIUFS UFS1 ON (CID.UF = UFS1.CODUF) 
                    WHERE MET.CODMETA = '12' 
                        AND EMP1.CODEMP NOT IN ('200','201','202','203') 
                        AND (MET.DTREF = TO_DATE(SYSDATE))),0) VLRMETA 
            FROM AD_PNBFATCONSOLIDADO PNB 
            WHERE (PNB.DTNEG = TO_CHAR(SYSDATE,'DD/MM/YYYY')) 
            GROUP BY PNB.DTNEG 
        
            UNION ALL 
        
            SELECT 
                SUM(NVL(FAT.FAT_BRUTO,0)) AS VLRBRUTO 
                ,0 AS VLRMETA 
            FROM AD_PLUBFATCONSOLIDADO FAT 
            WHERE (FAT.EMISSAO = TO_CHAR(SYSDATE,'DD/MM/YYYY') ) 
            AND (FAT.CFOP NOT IN ('1949', '5949', '2949', '6949')) 
            GROUP BY FAT.EMISSAO 
        
            UNION ALL 
        
            SELECT  
                0 AS VLRBRUTO 
                ,SUM(NVL(MET.PREVREC,0)) AS VLRMETA 
            FROM TGFMET MET 
            INNER JOIN TSIEMP EMP1 ON (MET.CODEMP = EMP1.CODEMP) 
            INNER JOIN TSICID CID ON (EMP1.CODCID = CID.CODCID) 
            INNER JOIN TSIUFS UFS1 ON (CID.UF = UFS1.CODUF) 
            WHERE MET.CODMETA = '12' 
            AND EMP1.CODEMP IN ('200','201','202','203') 
            AND (MET.DTREF BETWEEN TO_CHAR(SYSDATE,'DD/MM/YYYY') AND TO_CHAR(SYSDATE,'DD/MM/YYYY')) 
        ) T
      `;
      const result = await connection.execute(sql);
      return result.rows;
    } catch (error) {
      console.error('Erro em getDailyPerformance:', error);
      throw error;
    } finally {
      if (connection) {
        try { await connection.close(); } catch (e) { console.error(e); }
      }
    }
  }

  // Query Mensal
  async getMonthlyPerformance() {
    let connection;
    try {
      connection = await getConnection();
      const sql = `
        SELECT 
            (PNB.VLRLIQUIDO + PNBLUB.VLRBRUTO) AS VLRBRUTO 
            ,(PNB.VLRMETA + PNBLUB.VLRMETA) AS VLRMETA 
            ,FATMAX.VLRTOTMAX 
        FROM( 
            SELECT 
                VLRMETA.VLRMETA 
                ,NVL(FAT.VLRLIQUIDO,0) AS VLRLIQUIDO 
            FROM ( 
                SELECT  SUM(NVL(MET.PREVREC,0)) AS VLRMETA 
                FROM TGFMET MET 
                INNER JOIN TSIEMP EMP1 ON (MET.CODEMP = EMP1.CODEMP) 
                INNER JOIN TSICID CID ON (EMP1.CODCID = CID.CODCID) 
                INNER JOIN TSIUFS UFS1 ON (CID.UF = UFS1.CODUF) 
                WHERE MET.CODMETA = '12' 
                AND EMP1.CODEMP NOT IN ('200','201','202','203') 
                AND (MET.DTREF BETWEEN TRUNC(SYSDATE,'MM') AND TRUNC(LAST_DAY(SYSDATE))) )VLRMETA 
                ,(SELECT 
                    SUM(PNB.VALORVENDALIQUIDA) AS VLRLIQUIDO 
                FROM AD_PNBFATCONSOLIDADO PNB 
                WHERE (PNB.DTNEG BETWEEN TRUNC(SYSDATE,'MM') AND TRUNC(LAST_DAY(SYSDATE))) 
                ) FAT 
        ) PNB 
        ,(SELECT  
            VLRMETA.VLRMETA 
            ,NVL(FAT.VLRBRUTO,0) AS VLRBRUTO 
        FROM ( 
            SELECT  SUM(NVL(MET.PREVREC,0)) AS VLRMETA 
            FROM TGFMET MET 
            INNER JOIN TSIEMP EMP1 ON (MET.CODEMP = EMP1.CODEMP) 
            INNER JOIN TSICID CID ON (EMP1.CODCID = CID.CODCID) 
            INNER JOIN TSIUFS UFS1 ON (CID.UF = UFS1.CODUF) 
            WHERE MET.CODMETA = '12' 
            AND EMP1.CODEMP IN ('200','201','202','203') 
            AND (MET.DTREF BETWEEN TRUNC(SYSDATE,'MM') AND TRUNC(LAST_DAY(SYSDATE))) 
        ) VLRMETA 
        ,(SELECT 
            SUM(FAT.FAT_BRUTO ) AS VLRBRUTO 
            FROM AD_PLUBFATCONSOLIDADO FAT 
            WHERE (TO_DATE(FAT.EMISSAO,'DD/MM/YYYY') BETWEEN TRUNC(SYSDATE,'MM') AND TRUNC(LAST_DAY(SYSDATE))) 
            /*AND FAT.CFOP <> '5910'*/ 
        ) FAT 
        )PNBLUB 
        ,(SELECT 
            ROUND(MAX(FAT.VLRTOT),2) AS VLRTOTMAX 
        FROM ( 
            SELECT 
                TO_CHAR(FAT.DTNEG ,'MM/YYYY') AS MESANO 
                ,SUM(FAT.VALORVENDALIQUIDA) + NVL((SELECT 
                    SUM(PLUB.FAT_BRUTO ) AS VLRBRUTO 
                    FROM AD_PLUBFATCONSOLIDADO PLUB 
                    WHERE (TO_CHAR(TO_DATE(PLUB.EMISSAO,'DD/MM/YYYY'),'MM/YYYY') = TO_CHAR(FAT.DTNEG ,'MM/YYYY')) ),0)AS VLRTOT 
            FROM AD_PNBFATCONSOLIDADO FAT 
            GROUP BY TO_CHAR(FAT.DTNEG ,'MM/YYYY') 
        ) FAT) FATMAX
      `;
      const result = await connection.execute(sql);
      return result.rows; // Deve retornar 1 linha
    } catch (error) {
      console.error('Erro em getMonthlyPerformance:', error);
      throw error;
    } finally {
      if (connection) {
        try { await connection.close(); } catch (e) { console.error(e); }
      }
    }
  }

  // Query Anual
  async getAnnualPerformance() {
    let connection;
    try {
      connection = await getConnection();
      const sql = `
        SELECT 
            (PNB.VLRLIQUIDO + PNBLUB.VLRBRUTO) AS VLRBRUTO 
            ,(PNB.VLRMETA + PNBLUB.VLRMETA) AS VLRMETA 
            ,ROUND((((PNB.VLRLIQUIDO + PNBLUB.VLRBRUTO) / GREATEST(M.QTDMESES, 1)) * (12 - M.QTDMESES)) + (PNB.VLRLIQUIDO + PNBLUB.VLRBRUTO), 2) AS VLRPROJ 
            ,ROUND((((((PNB.VLRLIQUIDO + PNBLUB.VLRBRUTO) / GREATEST(M.QTDMESES, 1)) * (12 - M.QTDMESES)) + (PNB.VLRLIQUIDO + PNBLUB.VLRBRUTO)) / NULLIF(PNB.VLRMETA + PNBLUB.VLRMETA, 0)) * 100, 2) AS PERCPROJ 
        FROM 
            -- Bloco de Meses (M) 
            ( 
                SELECT ROUND(MONTHS_BETWEEN(TRUNC(SYSDATE), TRUNC(SYSDATE, 'YYYY')), 2) AS QTDMESES FROM DUAL 
            ) M 
            -- Bloco PNB 
            ,( 
                SELECT 
                    VLRMETA.VLRMETA 
                    ,FAT.VLRLIQUIDO 
                FROM ( 
                    SELECT SUM(NVL(MET.PREVREC,0)) AS VLRMETA 
                    FROM TGFMET MET 
                    INNER JOIN TSIEMP EMP1 ON (MET.CODEMP = EMP1.CODEMP) 
                    WHERE MET.CODMETA = '12' 
                    AND EMP1.CODEMP NOT IN ('200','201','202','203') 
                    AND MET.DTREF BETWEEN TRUNC(SYSDATE,'YYYY') AND (SELECT MAX(DTREF) FROM TGFMET WHERE CODMETA = '12' AND TRUNC(DTREF,'YYYY') = TRUNC(SYSDATE,'YYYY')) 
                ) VLRMETA, 
                ( 
                    SELECT SUM(PNB.VALORVENDALIQUIDA) AS VLRLIQUIDO 
                    FROM AD_PNBFATCONSOLIDADO PNB 
                    WHERE PNB.DTNEG BETWEEN TRUNC(SYSDATE,'YYYY') AND (SELECT MAX(DTREF) FROM TGFMET WHERE CODMETA = '12' AND TRUNC(DTREF,'YYYY') = TRUNC(SYSDATE,'YYYY')) 
                ) FAT 
            ) PNB 
            -- Bloco PNBLUB 
            ,( 
                SELECT  
                    VLRMETA.VLRMETA 
                    ,FAT.VLRBRUTO 
                FROM ( 
                    SELECT SUM(NVL(MET.PREVREC,0)) AS VLRMETA 
                    FROM TGFMET MET 
                    INNER JOIN TSIEMP EMP1 ON (MET.CODEMP = EMP1.CODEMP) 
                    WHERE MET.CODMETA = '12' 
                    AND EMP1.CODEMP IN ('200','201','202','203') 
                    AND MET.DTREF BETWEEN TRUNC(SYSDATE,'YYYY') AND (SELECT MAX(DTREF) FROM TGFMET WHERE CODMETA = '12' AND TRUNC(DTREF,'YYYY') = TRUNC(SYSDATE,'YYYY')) 
                ) VLRMETA, 
                ( 
                    SELECT SUM(FAT.FAT_BRUTO) AS VLRBRUTO 
                    FROM AD_PLUBFATCONSOLIDADO FAT 
                    WHERE FAT.EMISSAO BETWEEN TRUNC(SYSDATE,'YYYY') AND TRUNC(LAST_DAY(SYSDATE)) 
                ) FAT 
            ) PNBLUB
      `;
      const result = await connection.execute(sql);
      return result.rows; // Deve retornar 1 linha
    } catch (error) {
      console.error('Erro em getAnnualPerformance:', error);
      throw error;
    } finally {
      if (connection) {
        try { await connection.close(); } catch (e) { console.error(e); }
      }
    }
  }
}
