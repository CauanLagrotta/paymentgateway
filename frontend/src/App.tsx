const screens = [
    {
        href: "/checkout",
        title: "Checkout",
        description: "Onde o comprador vê e paga a cobrança.",
    },
    {
        href: "/painel",
        title: "Painel do produtor",
        description: "Vendas, saldo e pedido de saque.",
    },
    {
        href: "/suporte",
        title: "Tela de suporte",
        description: "Busca por ID e linha do tempo de cobranças e saques.",
    },
];

function App() {
    return (
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-6 py-12">
            <header className="space-y-2">
                <p className="text-sm font-semibold tracking-wide text-emerald-700 uppercase">AmploPay · simulador</p>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">Gateway de pagamentos (fictício)</h1>
                <p className="text-gray-600">Scaffold da Fase 0. As telas serão implementadas nas próximas fases.</p>
            </header>

            <ul className="grid gap-4 sm:grid-cols-3">
                {screens.map((screen) => (
                    <li key={screen.href}>
                        <a
                            href={screen.href}
                            className="block h-full rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition motion-safe:hover:border-emerald-300 motion-safe:hover:shadow"
                        >
                            <span className="block font-semibold text-gray-900">{screen.title}</span>
                            <span className="mt-1 block text-sm text-gray-600">{screen.description}</span>
                        </a>
                    </li>
                ))}
            </ul>

            <footer className="text-sm text-gray-500">
                Backend em <code className="font-mono">localhost:3000</code> · provedor em{" "}
                <code className="font-mono">localhost:4001</code> · receptor em{" "}
                <code className="font-mono">localhost:4002</code>
            </footer>
        </main>
    );
}

export default App;
