// js/api.js

const BASE_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTCqdorUkG3RfrtiNUXbraR69clgqOstPSmxYbSl4bkXpEn2V35nYtsmZlIlvO9U1UbG1GgAA7i6b9d/pub?gid=203454883&single=true&output=csv';
// Nota: Lembre-se de trocar o link acima pelo link da sua NOVA planilha publicada!
const SHEET_URL = `${BASE_URL}&t=${new Date().getTime()}`;

/**
 * Busca os dados da planilha e os converte em objetos JS
 */
async function fetchMenuData() {
    try {
        const response = await fetch(SHEET_URL);
        const data = await response.text();
        return parseCSV(data);
    } catch (error) {
        console.error("Erro ao carregar dados do Google Sheets:", error);
        return [];
    }
}

/**
 * Converte o texto CSV em um Array de Objetos
 */
function parseCSV(csvText) {
    const lines = csvText.split('\n');
    const result = [];
    const headers = lines[0].split(',');

    for (let i = 1; i < lines.length; i++) {
        // Ignora linhas vazias
        if (!lines[i].trim()) continue; 

        const obj = {};
        const currentLine = lines[i].split(',');

        headers.forEach((header, index) => {
            obj[header.trim().toLowerCase()] = currentLine[index]?.trim();
        });
        result.push(obj);
    }
    return result;
}

// Objeto com as regras de negócio (Adaptado para Quentinhas)
// Como combinado, os limites estão como Infinity (infinitos) temporariamente para deixar a escolha livre.
const REGRAS_NEGOCIO = {
    "P": { preco: 14.00, limiteAcomp: Infinity, limitePrato: Infinity },
    "M": { preco: 16.00, limiteAcomp: Infinity, limitePrato: Infinity },
    "G": { preco: 20.00, limiteAcomp: Infinity, limitePrato: Infinity }
};