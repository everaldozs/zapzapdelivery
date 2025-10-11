module.exports = [
"[project]/.next-internal/server/app/api/notificacoes/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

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
"[project]/src/app/api/notificacoes/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
        const notificacoes = [];
        // 1. Buscar pedidos recentes (últimas 24 horas)
        const { data: pedidosRecentes } = await supabase.from('pedidos').select('numero_do_pedido, total_do_pedido, data_criacao, status').eq('codigo_do_estabelecimento', estabelecimento).gte('data_criacao', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()).order('data_criacao', {
            ascending: false
        }).limit(3);
        if (pedidosRecentes && pedidosRecentes.length > 0) {
            pedidosRecentes.forEach((pedido)=>{
                const tempoDecorrido = calcularTempoDecorrido(pedido.data_criacao);
                notificacoes.push({
                    id: `pedido_${pedido.numero_do_pedido}`,
                    message: `Novo pedido #${pedido.numero_do_pedido} - R$ ${pedido.total_do_pedido}`,
                    time: tempoDecorrido,
                    type: 'info'
                });
            });
        }
        // 2. Buscar produto mais vendido do dia
        const { data: produtoPopular } = await supabase.from('itens_pedido').select(`
        codigo_produto,
        produtos!inner(nome_do_produto, categoria),
        pedidos!inner(data_criacao, codigo_do_estabelecimento)
      `).eq('pedidos.codigo_do_estabelecimento', estabelecimento).gte('pedidos.data_criacao', new Date().toISOString().split('T')[0]).limit(1);
        if (produtoPopular && produtoPopular.length > 0) {
            const produto = produtoPopular[0];
            notificacoes.push({
                id: 'produto_popular',
                message: `Item popular hoje: ${produto.produtos.nome_do_produto}`,
                time: '2h atrás',
                type: 'success'
            });
        }
        // 3. Verificar crescimento de categoria (comparar últimos 7 dias com 7 dias anteriores)
        const seteDiasAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const quatorzeDiasAtras = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
        const { data: vendasRecentes } = await supabase.from('itens_pedido').select(`
        quantidade,
        produtos!inner(categoria),
        pedidos!inner(data_criacao, codigo_do_estabelecimento)
      `).eq('pedidos.codigo_do_estabelecimento', estabelecimento).gte('pedidos.data_criacao', seteDiasAtras);
        const { data: vendasAnteriores } = await supabase.from('itens_pedido').select(`
        quantidade,
        produtos!inner(categoria),
        pedidos!inner(data_criacao, codigo_do_estabelecimento)
      `).eq('pedidos.codigo_do_estabelecimento', estabelecimento).gte('pedidos.data_criacao', quatorzeDiasAtras).lt('pedidos.data_criacao', seteDiasAtras);
        if (vendasRecentes && vendasAnteriores) {
            const categoriasRecentes = agruparPorCategoria(vendasRecentes);
            const categoriasAnteriores = agruparPorCategoria(vendasAnteriores);
            for(const categoria in categoriasRecentes){
                const vendaRecente = categoriasRecentes[categoria];
                const vendaAnterior = categoriasAnteriores[categoria] || 0;
                if (vendaAnterior > 0) {
                    const crescimento = (vendaRecente - vendaAnterior) / vendaAnterior * 100;
                    if (crescimento > 10) {
                        notificacoes.push({
                            id: `crescimento_${categoria}`,
                            message: `Categoria ${categoria} cresceu ${crescimento.toFixed(0)}%`,
                            time: '5h atrás',
                            type: 'success'
                        });
                        break; // Apenas uma notificação de crescimento
                    }
                }
            }
        }
        // 4. Lembrete para atualizar preços (se não houver outras notificações suficientes)
        if (notificacoes.length < 3) {
            notificacoes.push({
                id: 'lembrete_precos',
                message: 'Lembrete: Revisar preços dos produtos',
                time: '1d atrás',
                type: 'warning'
            });
        }
        // Limitar a 3 notificações mais recentes
        const notificacoesLimitadas = notificacoes.slice(0, 3);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(notificacoesLimitadas);
    } catch (error) {
        console.error('Erro ao buscar notificações:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Erro interno do servidor'
        }, {
            status: 500
        });
    }
}
function calcularTempoDecorrido(dataString) {
    const agora = new Date();
    const data = new Date(dataString);
    const diferencaMs = agora.getTime() - data.getTime();
    const minutos = Math.floor(diferencaMs / (1000 * 60));
    const horas = Math.floor(diferencaMs / (1000 * 60 * 60));
    const dias = Math.floor(diferencaMs / (1000 * 60 * 60 * 24));
    if (dias > 0) {
        return `${dias}d atrás`;
    } else if (horas > 0) {
        return `${horas}h atrás`;
    } else if (minutos > 0) {
        return `${minutos}min atrás`;
    } else {
        return 'Agora';
    }
}
function agruparPorCategoria(vendas) {
    const resultado = {};
    vendas.forEach((venda)=>{
        const categoria = venda.produtos.categoria;
        if (!resultado[categoria]) {
            resultado[categoria] = 0;
        }
        resultado[categoria] += venda.quantidade;
    });
    return resultado;
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__29a89a13._.js.map