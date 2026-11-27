
import {
    Activity,
    Camera,
    LayoutDashboard,
    RefreshCw,
    Shield,
} from "lucide-react";

export default function Navbar({
    onRegisterCamera,
    onRefresh,
    activePage,
    onNavigate,
    refreshing = false,
}) {
    const navItems = [
        { label: "Surveillance Grid", id: "surveillance", icon: LayoutDashboard },
        { label: "Server & Cloud Telemetry", id: "telemetry", icon: Activity },
    ];

    return (
        <header className="sticky top-0 z-40 border-b border-[#27313a] bg-[#141a20]/95 backdrop-blur-xl">
            <div className="relative mx-auto flex h-[68px] max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-9">
                {/* BRAND */}
                <div className="flex shrink-0 items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#344a4a] bg-[#223331] text-[#a8d2c5]">
                        <Shield size={17} />
                    </div>

                    <div>
                        <h1 className="text-[13px] font-bold tracking-[0.15em] text-slate-100">
                            VIGILO
                        </h1>
                        <p className="hidden text-[8px] tracking-[0.12em] text-slate-500 sm:block">
                            SURVEILLANCE SYSTEM
                        </p>
                    </div>
                </div>

                {/* NAVIGATION */}
                <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = item.id === "surveillance" ? (activePage === "surveillance" || activePage === "overview" || activePage === "cameras") : activePage === item.id;

                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-[11px] transition-all duration-300 ${isActive
                                        ? "bg-[#243237] text-[#c3dbd5]"
                                        : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-200"
                                    }`}
                            >
                                <Icon size={14} />
                                {item.label}

                                {isActive && (
                                    <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#79aaa0]" />
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* RIGHT ACTIONS */}
                <div className="ml-auto flex shrink-0 items-center gap-2">
                    <div className="hidden items-center gap-1.5 rounded-full border border-[#2c3935] px-2.5 py-1.5 sm:flex">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        <span className="text-[9px] text-slate-400">System online</span>
                    </div>

                    <button
                        type="button"
                        onClick={onRegisterCamera}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#347f87] bg-[#183238] px-2.5 text-[10px] font-medium text-[#a8e0df] transition-all duration-200 hover:bg-[#21434a] active:scale-[0.97]"
                    >
                        <span className="text-sm leading-none">+</span>
                        <span className="hidden sm:inline">Register camera</span>
                        <span className="sm:hidden">Register</span>
                    </button>

                    {/* REFRESH ICON AT THE END */}
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        disabled={refreshing}
                        title="Refresh dashboard"
                        aria-label="Refresh dashboard"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2c3740] bg-[#1b2229] text-slate-400 transition-all duration-200 hover:border-[#45535e] hover:bg-[#252e37] hover:text-slate-200 active:scale-95 disabled:opacity-60"
                    >
                        <RefreshCw
                            size={13}
                            className={refreshing ? "animate-spin" : ""}
                        />
                    </button>
                </div>
            </div>
        </header>
    );
}
