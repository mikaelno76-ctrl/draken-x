/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) – CONNYS ORDERBLOCK (maskinservice.js)
 * Conny hjälper sin mamma i Karins Maskinservice, och han tar jobbet på större
 * allvar än läget tål: allt som brummar är en kund, även i en tronsal.
 *
 * Här hålls ordningen på orderblocket. Fru Linds dammsugare var nummer sjutton
 * (se karin.js), så den första kunden Conny skriver upp under resan blir
 * nummer arton, vem det än råkar bli.
 * ============================================================================
 */
window.Maskinservice = {
    ORD: ['arton', 'nitton', 'tjugo', 'tjugoett', 'tjugotvå', 'tjugotre', 'tjugofyra'],

    /** Skriv upp en ny kund och få ordernumret i ord. Samma kund skrivs bara upp en gång. */
    skrivUpp(gs, kund) {
        if (!gs.flags['order_' + kund]) {
            const n = gs.flags.orderblock || 0;
            gs.setFlag('orderblock', n + 1);
            gs.setFlag('order_' + kund, n + 18);
        }
        return this.nummer(gs, kund);
    },

    /** Kundens ordernummer i ord, eller null om kunden inte står i blocket. */
    nummer(gs, kund) {
        const n = gs.flags['order_' + kund];   // getFlag() svarar bara ja eller nej, numret står i flags
        return n ? (this.ORD[n - 18] || String(n)) : null;
    },

    har(gs, kund) { return !!gs.flags['order_' + kund]; }
};
