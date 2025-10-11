module.exports = [
"[project]/.next-internal/server/app/api/vendas/categoria/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/punycode [external] (punycode, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("punycode", () => require("punycode"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[project]/src/app/api/vendas/categoria/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/supabase-js/dist/module/index.js [app-route] (ecmascript) <locals>");
;
;
const supabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createClient"])(("TURBOPACK compile-time value", "https://chltyyagyhebmnnjvgwl.supabase.co"), process.env.SUPABASE_SERVICE_ROLE_KEY);
async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const estabelecimento = searchParams.get('estabelecimento');
        console.log('🔍 Buscando vendas por categoria para estabelecimento:', estabelecimento);
        if (!estabelecimento) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Parâmetro estabelecimento é obrigatório'
            }, {
                status: 400
            });
        }
        // Buscar todos os pedidos com seus itens e produtos
        let query = supabase.from('pedidos').select(`
        codigo,
        total_do_pedido,
        status,
        data_criacao,
        itens_pedido (
          quantidade,
          preco_unitario,
          produtos:codigo_produto (
            codigo,
            nome_do_produto,
            categoria
          )
        )
      `).neq('status', 'cancelado_cliente').neq('status', 'cancelado_estabelecimento');
        if (estabelecimento) {
            query = query.eq('codigo_do_estabelecimento', estabelecimento);
        }
        const { data: pedidos, error } = await query;
        if (error) {
            console.error('❌ Erro ao buscar pedidos:', error);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                message: 'Erro ao buscar dados de vendas',
                details: error.message
            }, {
                status: 500
            });
        }
        if (!pedidos || pedidos.length === 0) {
            console.log('⚠️ Nenhum pedido encontrado');
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: true,
                data: []
            });
        }
        // Processar dados para agrupar por categoria
        const vendasPorCategoria = {};
        pedidos.forEach((pedido)=>{
            if (pedido.itens_pedido && Array.isArray(pedido.itens_pedido)) {
                pedido.itens_pedido.forEach((item)=>{
                    if (item.produtos && item.produtos.categoria) {
                        const categoria = item.produtos.categoria;
                        const quantidade = item.quantidade || 0;
                        const receita = (item.quantidade || 0) * (item.preco_unitario || 0);
                        if (!vendasPorCategoria[categoria]) {
                            vendasPorCategoria[categoria] = {
                                vendas: 0,
                                receita: 0
                            };
                        }
                        vendasPorCategoria[categoria].vendas += quantidade;
                        vendasPorCategoria[categoria].receita += receita;
                    }
                });
            }
        });
        // Converter para formato do gráfico
        const dadosGrafico = Object.entries(vendasPorCategoria).map(([categoria, dados])=>{
            // Definir cores por categoria
            let cor = '#6b7280'; // cor padrão (cinza)
            switch(categoria.toLowerCase()){
                case 'hambúrgueres':
                case 'hamburguers':
                    cor = '#ef4444'; // vermelho
                    break;
                case 'pizzas':
                    cor = '#f97316'; // laranja
                    break;
                case 'bebidas':
                    cor = '#eab308'; // amarelo
                    break;
                case 'espetinhos':
                    cor = '#22c55e'; // verde
                    break;
                case 'acompanhamentos':
                    cor = '#8b5cf6'; // roxo
                    break;
                case 'sobremesas':
                    cor = '#ec4899'; // rosa
                    break;
            }
            return {
                name: categoria,
                vendas: dados.vendas,
                receita: dados.receita,
                fill: cor
            };
        });
        // Ordenar por quantidade de vendas (decrescente)
        dadosGrafico.sort((a, b)=>b.vendas - a.vendas);
        console.log('✅ Dados de vendas por categoria processados:', dadosGrafico);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: true,
            data: dadosGrafico,
            totalCategorias: dadosGrafico.length,
            totalVendas: dadosGrafico.reduce((sum, cat)=>sum + cat.vendas, 0),
            receitaTotal: dadosGrafico.reduce((sum, cat)=>sum + cat.receita, 0)
        });
    } catch (error) {
        console.error('💥 Erro geral na API de vendas por categoria:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            message: 'Erro interno do servidor'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__f7a656bf._.js.map