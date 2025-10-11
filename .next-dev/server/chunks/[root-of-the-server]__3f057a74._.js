module.exports = [
"[project]/.next-internal/server/app/api/receita/variacao/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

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
"[project]/src/app/api/receita/variacao/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
        if (!estabelecimento) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Parâmetro estabelecimento é obrigatório'
            }, {
                status: 400
            });
        }
        // Data atual
        const hoje = new Date();
        const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
        const fimHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 23, 59, 59);
        // Data de ontem
        const ontem = new Date(hoje);
        ontem.setDate(ontem.getDate() - 1);
        const inicioOntem = new Date(ontem.getFullYear(), ontem.getMonth(), ontem.getDate());
        const fimOntem = new Date(ontem.getFullYear(), ontem.getMonth(), ontem.getDate(), 23, 59, 59);
        // Mês atual
        const inicioMesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        const fimMesAtual = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59);
        // Mês anterior
        const mesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
        const inicioMesAnterior = new Date(mesAnterior.getFullYear(), mesAnterior.getMonth(), 1);
        const fimMesAnterior = new Date(mesAnterior.getFullYear(), mesAnterior.getMonth() + 1, 0, 23, 59, 59);
        // Buscar pedidos de hoje
        const { data: pedidosHoje, error: errorHoje } = await supabase.from('pedidos').select('total_do_pedido').eq('codigo_do_estabelecimento', estabelecimento).gte('data_criacao', inicioHoje.toISOString()).lte('data_criacao', fimHoje.toISOString());
        if (errorHoje) {
            console.error('Erro ao buscar pedidos de hoje:', errorHoje);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Erro interno do servidor'
            }, {
                status: 500
            });
        }
        // Buscar pedidos de ontem
        const { data: pedidosOntem, error: errorOntem } = await supabase.from('pedidos').select('total_do_pedido').eq('codigo_do_estabelecimento', estabelecimento).gte('data_criacao', inicioOntem.toISOString()).lte('data_criacao', fimOntem.toISOString());
        if (errorOntem) {
            console.error('Erro ao buscar pedidos de ontem:', errorOntem);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Erro interno do servidor'
            }, {
                status: 500
            });
        }
        // Buscar pedidos do mês atual
        const { data: pedidosMesAtual, error: errorMesAtual } = await supabase.from('pedidos').select('total_do_pedido').eq('codigo_do_estabelecimento', estabelecimento).gte('data_criacao', inicioMesAtual.toISOString()).lte('data_criacao', fimMesAtual.toISOString());
        if (errorMesAtual) {
            console.error('Erro ao buscar pedidos do mês atual:', errorMesAtual);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Erro interno do servidor'
            }, {
                status: 500
            });
        }
        // Buscar pedidos do mês anterior
        const { data: pedidosMesAnterior, error: errorMesAnterior } = await supabase.from('pedidos').select('total_do_pedido').eq('codigo_do_estabelecimento', estabelecimento).gte('data_criacao', inicioMesAnterior.toISOString()).lte('data_criacao', fimMesAnterior.toISOString());
        if (errorMesAnterior) {
            console.error('Erro ao buscar pedidos do mês anterior:', errorMesAnterior);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Erro interno do servidor'
            }, {
                status: 500
            });
        }
        // Calcular receitas
        const receitaHoje = pedidosHoje?.reduce((sum, pedido)=>sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;
        const receitaOntem = pedidosOntem?.reduce((sum, pedido)=>sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;
        const receitaMesAtual = pedidosMesAtual?.reduce((sum, pedido)=>sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;
        const receitaMesAnterior = pedidosMesAnterior?.reduce((sum, pedido)=>sum + (parseFloat(pedido.total_do_pedido) || 0), 0) || 0;
        // Calcular variações percentuais
        const variacaoHoje = receitaOntem > 0 ? (receitaHoje - receitaOntem) / receitaOntem * 100 : 0;
        const variacaoMes = receitaMesAnterior > 0 ? (receitaMesAtual - receitaMesAnterior) / receitaMesAnterior * 100 : 0;
        // Formatar as variações
        const formatarVariacao = (variacao)=>{
            const sinal = variacao >= 0 ? '+' : '';
            return `${sinal}${variacao.toFixed(1)}%`;
        };
        const response = {
            receitaHoje,
            receitaOntem,
            receitaMesAtual,
            receitaMesAnterior,
            variacaoHoje: formatarVariacao(variacaoHoje),
            variacaoMes: formatarVariacao(variacaoMes),
            variacaoHojeNumero: variacaoHoje,
            variacaoMesNumero: variacaoMes
        };
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(response);
    } catch (error) {
        console.error('Erro na API de variação de receita:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Erro interno do servidor'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__3f057a74._.js.map