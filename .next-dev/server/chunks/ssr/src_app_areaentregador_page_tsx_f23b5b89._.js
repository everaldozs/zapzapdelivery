module.exports = [
"[project]/src/app/areaentregador/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AreaEntregador
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/AuthContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$ToastContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/contexts/ToastContext.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
function AreaEntregador() {
    const { usuario, logout, loading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AuthContext"]);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const { showSuccess } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$contexts$2f$ToastContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useToast"])();
    const [abaAtiva, setAbaAtiva] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('disponíveis');
    const [pedidosDisponiveis, setPedidosDisponiveis] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [meusPedidos, setMeusPedidos] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [historico, setHistorico] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [carregando, setCarregando] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [novaSenha, setNovaSenha] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [confirmarSenha, setConfirmarSenha] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        console.log('=== DEBUG ÁREA ENTREGADOR ===');
        console.log('Loading:', loading);
        console.log('Usuario:', usuario);
        console.log('Tipo usuario:', usuario?.tipo_usuario);
        if (loading) {
            console.log('Ainda carregando, aguardando...');
            return;
        }
        if (!usuario) {
            console.log('Usuário não encontrado, redirecionando...');
            router.push('/');
            return;
        }
        const tipoUsuario = (usuario.tipo_usuario || usuario?.tipo || '').toLowerCase();
        if (tipoUsuario !== 'entregador') {
            console.log('Tipo de usuário inválido:', usuario.tipo_usuario);
            alert('Acesso negado. Esta área é exclusiva para entregadores.');
            router.push('/');
            return;
        }
        console.log('Usuário entregador válido, carregando dados...');
        carregarPedidosDisponiveis();
        carregarMeusPedidos();
        carregarHistorico();
        // Auto-refresh para pedidos disponíveis a cada 30 segundos
        const interval = setInterval(()=>{
            if (abaAtiva === 'disponíveis') {
                carregarPedidosDisponiveis();
            }
        }, 30000);
        return ()=>clearInterval(interval);
    }, [
        usuario,
        loading,
        router,
        abaAtiva
    ]);
    const carregarPedidosDisponiveis = async ()=>{
        try {
            setCarregando(true);
            // Incluir o código do estabelecimento na requisição para filtrar corretamente
            const params = new URLSearchParams();
            if (usuario?.codigo_estabelecimento) {
                params.append('estabelecimento', usuario.codigo_estabelecimento);
            }
            console.log('[Pedidos Disponíveis] Params:', params.toString());
            const response = await fetch(`/api/area-entregador/pedidos-disponiveis?${params.toString()}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const ctDisp = response.headers.get('content-type') || '';
            let data;
            if (ctDisp.includes('application/json')) {
                data = await response.json();
            } else {
                const text = await response.text();
                console.error('[Pedidos Disponíveis] Resposta não JSON:', {
                    status: response.status,
                    text
                });
                alert('Erro ao carregar pedidos: resposta inesperada do servidor.');
                setPedidosDisponiveis([]);
                setCarregando(false);
                return;
            }
            if (data.success && data.pedidos) {
                setPedidosDisponiveis(data.pedidos);
            } else {
                console.error('Erro ao carregar pedidos disponíveis:', data.error);
                setPedidosDisponiveis([]);
                // Se o token expirou, redirecionar para login
                if (data.error === 'Token expirado' || data.error === 'Token inválido') {
                    alert('Sua sessão expirou. Por favor, faça login novamente.');
                    localStorage.removeItem('token');
                    router.push('/');
                }
            }
        } catch (error) {
            console.error('Erro ao carregar pedidos disponíveis:', error);
            setPedidosDisponiveis([]);
        } finally{
            setCarregando(false);
        }
    };
    const carregarMeusPedidos = async ()=>{
        try {
            const response = await fetch('/api/area-entregador/meus-pedidos', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const ctMeus = response.headers.get('content-type') || '';
            let data;
            if (ctMeus.includes('application/json')) {
                data = await response.json();
            } else {
                const text = await response.text();
                console.error('[Meus Pedidos] Resposta não JSON:', {
                    status: response.status,
                    text
                });
                alert('Erro ao carregar meus pedidos: resposta inesperada do servidor.');
                setMeusPedidos([]);
                return;
            }
            if (data.success && data.pedidos) {
                setMeusPedidos(data.pedidos);
            } else {
                console.error('Erro ao carregar meus pedidos:', data.error);
                setMeusPedidos([]);
                // Se o token expirou, redirecionar para login
                if (data.error === 'Token expirado' || data.error === 'Token inválido') {
                    alert('Sua sessão expirou. Por favor, faça login novamente.');
                    localStorage.removeItem('token');
                    router.push('/');
                }
            }
        } catch (error) {
            console.error('Erro ao carregar meus pedidos:', error);
            setMeusPedidos([]);
        }
    };
    const carregarHistorico = async ()=>{
        try {
            const response = await fetch('/api/area-entregador/historico', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const ctHist = response.headers.get('content-type') || '';
            let data;
            if (ctHist.includes('application/json')) {
                data = await response.json();
            } else {
                const text = await response.text();
                console.error('[Histórico] Resposta não JSON:', {
                    status: response.status,
                    text
                });
                alert('Erro ao carregar histórico: resposta inesperada do servidor.');
                setHistorico([]);
                return;
            }
            if (data.success && data.pedidos) {
                setHistorico(data.pedidos);
            } else {
                console.error('Erro ao carregar histórico:', data.error);
                setHistorico([]);
                // Se o token expirou, redirecionar para login
                if (data.error === 'Token expirado' || data.error === 'Token inválido') {
                    alert('Sua sessão expirou. Por favor, faça login novamente.');
                    localStorage.removeItem('token');
                    router.push('/');
                }
            }
        } catch (error) {
            console.error('Erro ao carregar histórico:', error);
            setHistorico([]);
        }
    };
    const aceitarPedido = async (codigoPedido)=>{
        setCarregando(true);
        try {
            // Buscar o código do entregador na tabela entregadores usando o email do usuário
            const entregadorResponse = await fetch(`/api/area-entregador/buscar-entregador?email=${usuario?.email}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            let codigoEntregador = null;
            if (entregadorResponse.ok) {
                const ctEnt = entregadorResponse.headers.get('content-type') || '';
                if (ctEnt.includes('application/json')) {
                    const entregadorData = await entregadorResponse.json();
                    codigoEntregador = entregadorData.codigo;
                } else {
                    const text = await entregadorResponse.text();
                    console.error('[Buscar Entregador] Resposta não JSON:', {
                        status: entregadorResponse.status,
                        text
                    });
                    alert('Erro ao buscar entregador: resposta inesperada do servidor.');
                    setCarregando(false);
                    return;
                }
            }
            if (!codigoEntregador) {
                alert('Erro: Entregador não encontrado');
                return;
            }
            const response = await fetch('/api/area-entregador/aceitar-pedido', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    codigoPedido: codigoPedido,
                    codigoEntregador: codigoEntregador
                })
            });
            const ctAceite = response.headers.get('content-type') || '';
            if (response.ok) {
                if (ctAceite.includes('application/json')) {
                    const data = await response.json();
                    if (data.success) {
                        const audio = new Audio('/sounds/notification.mp3');
                        audio.play().catch((e)=>console.log('Erro ao reproduzir som:', e));
                        showSuccess('Pedido aceito com sucesso!');
                        carregarPedidosDisponiveis();
                        carregarMeusPedidos();
                    } else {
                        alert(`Erro ao aceitar pedido: ${data.error || 'Falha desconhecida'}`);
                    }
                } else {
                    const text = await response.text();
                    console.error('[Aceitar Pedido] Resposta não JSON (OK):', {
                        status: response.status,
                        text
                    });
                    alert('Pedido aceito, porém resposta inesperada do servidor.');
                }
            } else {
                if (ctAceite.includes('application/json')) {
                    const error = await response.json();
                    alert(`Erro ao aceitar pedido: ${error.error || 'Falha desconhecida'}`);
                } else {
                    const text = await response.text();
                    console.error('[Aceitar Pedido] Resposta não JSON (Erro):', {
                        status: response.status,
                        text
                    });
                    alert('Erro ao aceitar pedido: resposta inesperada do servidor.');
                }
            }
        } catch (error) {
            console.error('Erro ao aceitar pedido:', error);
            alert('Erro ao aceitar pedido');
        } finally{
            setCarregando(false);
        }
    };
    const atualizarStatusPedido = async (codigoPedido, novoStatus)=>{
        setCarregando(true);
        try {
            // Mapear status para o padrão do Kanban
            const statusMap = novoStatus === 'entregue' ? 'pedido_entregue' : novoStatus;
            const response = await fetch(`/api/pedidos/${codigoPedido}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    status: statusMap
                })
            });
            if (response.ok) {
                showSuccess('Status atualizado com sucesso!');
                carregarMeusPedidos();
                carregarHistorico();
            } else {
                const ct = response.headers.get('content-type') || '';
                if (ct.includes('application/json')) {
                    const error = await response.json();
                    alert(`Erro ao atualizar status: ${error.error || error.message || 'Falha desconhecida'}`);
                } else {
                    const text = await response.text();
                    console.error('[Atualizar Status] Resposta não JSON:', {
                        status: response.status,
                        text
                    });
                    alert('Erro ao atualizar status: resposta inesperada do servidor.');
                }
            }
        } catch (error) {
            console.error('Erro ao atualizar status:', error);
            alert('Erro ao atualizar status');
        } finally{
            setCarregando(false);
        }
    };
    const alterarSenha = async ()=>{
        if (novaSenha !== confirmarSenha) {
            alert('As senhas não coincidem');
            return;
        }
        if (novaSenha.length < 6) {
            alert('A senha deve ter pelo menos 6 caracteres');
            return;
        }
        setCarregando(true);
        try {
            const response = await fetch('/api/area-cliente/alterar-senha', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nova_senha: novaSenha
                })
            });
            if (response.ok) {
                showSuccess('Senha alterada com sucesso!');
                setNovaSenha('');
                setConfirmarSenha('');
            } else {
                const error = await response.json();
                alert(`Erro ao alterar senha: ${error.error}`);
            }
        } catch (error) {
            console.error('Erro ao alterar senha:', error);
            alert('Erro ao alterar senha');
        } finally{
            setCarregando(false);
        }
    };
    const formatarMoeda = (valor)=>{
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    };
    const formatarData = (data)=>{
        if (!data) return '—';
        const d = new Date(data);
        return isNaN(d.getTime()) ? '—' : d.toLocaleString('pt-BR');
    };
    const gerarLinkGoogleMaps = (endereco)=>{
        if (!endereco) return '';
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;
    };
    const renderPedido = (pedido, tipo)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500 mb-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex justify-between items-start mb-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "font-bold text-lg",
                                    children: [
                                        "Pedido #",
                                        pedido.numero_do_pedido
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 397,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-gray-600",
                                    children: formatarData(pedido.data_criacao)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 398,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-sm text-gray-600",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "Estabelecimento:"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/areaentregador/page.tsx",
                                            lineNumber: 399,
                                            columnNumber: 48
                                        }, this),
                                        " ",
                                        pedido.estabelecimentos.nome
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 399,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 396,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "text-right",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "font-bold text-xl text-green-600",
                                    children: formatarMoeda(pedido.total_do_pedido)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 402,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `px-2 py-1 rounded text-sm ${pedido.status === 'pronto' ? 'bg-yellow-100 text-yellow-800' : pedido.status === 'aceito_entregador' ? 'bg-blue-100 text-blue-800' : pedido.status === 'pedido_entregue' || pedido.status === 'entregue' ? 'bg-green-100 text-green-800' : pedido.status === 'pedido_confirmado' ? 'bg-orange-100 text-orange-800' : pedido.status === 'preparando' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`,
                                    children: pedido.status.replace('_', ' ').toUpperCase()
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 403,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 401,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 395,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Cliente:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 417,
                                    columnNumber: 12
                                }, this),
                                " ",
                                pedido.clientes.nome,
                                " ",
                                pedido.clientes.sobrenome
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 417,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Telefone:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 418,
                                    columnNumber: 12
                                }, this),
                                " ",
                                pedido.clientes.telefone
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 418,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Endereço do Cliente:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 419,
                                    columnNumber: 12
                                }, this),
                                " ",
                                pedido?.endereco_cliente ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: gerarLinkGoogleMaps(pedido.endereco_cliente),
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    className: "text-blue-600 hover:underline",
                                    children: pedido.endereco_cliente
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 420,
                                    columnNumber: 11
                                }, this) : '—'
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 419,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Forma de Pagamento:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 429,
                                    columnNumber: 12
                                }, this),
                                " ",
                                pedido.forma_de_pagamento
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 429,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Taxa de Entrega:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 430,
                                    columnNumber: 12
                                }, this),
                                " ",
                                formatarMoeda(pedido.valor_entrega)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 430,
                            columnNumber: 9
                        }, this),
                        pedido.observacao && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Observações:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 431,
                                    columnNumber: 34
                                }, this),
                                " ",
                                pedido.observacao
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 431,
                            columnNumber: 31
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 416,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Estabelecimento:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 435,
                                    columnNumber: 12
                                }, this),
                                " ",
                                pedido.estabelecimentos.nome
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 435,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Endereço do Estabelecimento:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 436,
                                    columnNumber: 12
                                }, this),
                                " ",
                                pedido.estabelecimentos.endereco ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: gerarLinkGoogleMaps(pedido.estabelecimentos.endereco),
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    className: "text-blue-600 hover:underline",
                                    children: pedido.estabelecimentos.endereco
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 437,
                                    columnNumber: 11
                                }, this) : '—'
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 436,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Telefone do Estabelecimento:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 446,
                                    columnNumber: 12
                                }, this),
                                " ",
                                pedido.estabelecimentos.telefone
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 446,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 434,
                    columnNumber: 7
                }, this),
                tipo === 'disponivel' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    onClick: ()=>aceitarPedido(pedido.codigo),
                    disabled: carregando,
                    className: "w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50",
                    children: carregando ? 'Aceitando...' : 'Aceitar Pedido'
                }, void 0, false, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 450,
                    columnNumber: 9
                }, this),
                tipo === 'meu' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    onClick: ()=>atualizarStatusPedido(pedido.codigo, 'pedido_entregue'),
                    disabled: carregando,
                    className: "w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50",
                    children: carregando ? 'Atualizando...' : 'Marcar como Entregue'
                }, void 0, false, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 460,
                    columnNumber: 9
                }, this),
                tipo === 'historico' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-sm text-gray-600 mt-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                            children: "Atualizado em:"
                        }, void 0, false, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 471,
                            columnNumber: 11
                        }, this),
                        " ",
                        formatarData(pedido.data_atualizacao)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 470,
                    columnNumber: 9
                }, this)
            ]
        }, pedido.codigo, true, {
            fileName: "[project]/src/app/areaentregador/page.tsx",
            lineNumber: 394,
            columnNumber: 5
        }, this);
    if (!usuario) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            children: "Carregando..."
        }, void 0, false, {
            fileName: "[project]/src/app/areaentregador/page.tsx",
            lineNumber: 478,
            columnNumber: 12
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-gray-100",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "bg-white shadow-md p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                            className: "text-2xl font-bold text-gray-800",
                            children: "Área do Entregador"
                        }, void 0, false, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 486,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center space-x-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-gray-600",
                                    children: [
                                        "Olá, ",
                                        usuario.nome
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 488,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: logout,
                                    className: "bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded",
                                    children: "Sair"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 489,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/areaentregador/page.tsx",
                            lineNumber: 487,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 485,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/areaentregador/page.tsx",
                lineNumber: 484,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                className: "bg-white border-b",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "max-w-7xl mx-auto px-4 sm:px-6 overflow-x-auto",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex space-x-4 sm:space-x-8 min-w-max whitespace-nowrap",
                        children: [
                            {
                                id: 'disponíveis',
                                label: 'Pedidos Disponíveis'
                            },
                            {
                                id: 'meus-pedidos',
                                label: 'Meus Pedidos'
                            },
                            {
                                id: 'histórico',
                                label: 'Histórico'
                            },
                            {
                                id: 'perfil',
                                label: 'Perfil'
                            }
                        ].map((aba)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>setAbaAtiva(aba.id),
                                className: `py-3 sm:py-4 px-4 sm:px-6 border-b-2 font-medium text-sm sm:text-base ${abaAtiva === aba.id ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`,
                                children: aba.label
                            }, aba.id, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 509,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/app/areaentregador/page.tsx",
                        lineNumber: 502,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/areaentregador/page.tsx",
                    lineNumber: 501,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/areaentregador/page.tsx",
                lineNumber: 500,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6",
                children: [
                    abaAtiva === 'disponíveis' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        className: "text-lg sm:text-xl font-semibold",
                                        children: "Pedidos Disponíveis para Entrega"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/areaentregador/page.tsx",
                                        lineNumber: 530,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: carregarPedidosDisponiveis,
                                        className: "bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded",
                                        children: "Atualizar"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/areaentregador/page.tsx",
                                        lineNumber: 531,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 529,
                                columnNumber: 13
                            }, this),
                            pedidosDisponiveis.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-center py-8",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-gray-500",
                                    children: "Nenhum pedido disponível no momento"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 540,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 539,
                                columnNumber: 15
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3",
                                children: pedidosDisponiveis.map((pedido)=>renderPedido(pedido, 'disponivel'))
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 543,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/areaentregador/page.tsx",
                        lineNumber: 528,
                        columnNumber: 11
                    }, this),
                    abaAtiva === 'meus-pedidos' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "text-lg sm:text-xl font-semibold mb-4 sm:mb-6",
                                children: "Meus Pedidos em Andamento"
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 552,
                                columnNumber: 13
                            }, this),
                            meusPedidos.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-center py-8",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-gray-500",
                                    children: "Você não possui pedidos em andamento"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 555,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 554,
                                columnNumber: 15
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3",
                                children: meusPedidos.map((pedido)=>renderPedido(pedido, 'meu'))
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 558,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/areaentregador/page.tsx",
                        lineNumber: 551,
                        columnNumber: 11
                    }, this),
                    abaAtiva === 'histórico' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "text-lg sm:text-xl font-semibold mb-4 sm:mb-6",
                                children: "Histórico de Entregas"
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 567,
                                columnNumber: 13
                            }, this),
                            historico.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-center py-8",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-gray-500",
                                    children: "Nenhuma entrega realizada ainda"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/areaentregador/page.tsx",
                                    lineNumber: 570,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 569,
                                columnNumber: 15
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3",
                                children: historico.map((pedido)=>renderPedido(pedido, 'historico'))
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 573,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/areaentregador/page.tsx",
                        lineNumber: 566,
                        columnNumber: 11
                    }, this),
                    abaAtiva === 'perfil' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "max-w-md mx-auto px-4 sm:px-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "text-lg sm:text-xl font-semibold mb-4 sm:mb-6",
                                children: "Alterar Senha"
                            }, void 0, false, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 582,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "bg-white p-6 rounded-lg shadow-md",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mb-4",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "block text-gray-700 text-sm font-bold mb-2",
                                                children: "Nova Senha"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                                lineNumber: 585,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "password",
                                                value: novaSenha,
                                                onChange: (e)=>setNovaSenha(e.target.value),
                                                className: "w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500",
                                                placeholder: "Digite a nova senha"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                                lineNumber: 588,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/areaentregador/page.tsx",
                                        lineNumber: 584,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mb-6",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "block text-gray-700 text-sm font-bold mb-2",
                                                children: "Confirmar Nova Senha"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                                lineNumber: 597,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "password",
                                                value: confirmarSenha,
                                                onChange: (e)=>setConfirmarSenha(e.target.value),
                                                className: "w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500",
                                                placeholder: "Confirme a nova senha"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                                lineNumber: 600,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/areaentregador/page.tsx",
                                        lineNumber: 596,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: alterarSenha,
                                        disabled: carregando || !novaSenha || !confirmarSenha,
                                        className: "w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50",
                                        children: carregando ? 'Alterando...' : 'Alterar Senha'
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/areaentregador/page.tsx",
                                        lineNumber: 608,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/areaentregador/page.tsx",
                                lineNumber: 583,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/areaentregador/page.tsx",
                        lineNumber: 581,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/areaentregador/page.tsx",
                lineNumber: 526,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/areaentregador/page.tsx",
        lineNumber: 482,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=src_app_areaentregador_page_tsx_f23b5b89._.js.map