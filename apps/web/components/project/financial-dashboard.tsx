"use client";

import { useState, useEffect } from "react";
import {
    DollarSign,
    TrendingUp,
    Zap,
    RefreshCw,
    Loader2,
    BarChart3,
    ArrowUpRight,
    Activity,
    Users,
    ChevronRight,
    Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar
} from "recharts";
import { api, getToken } from "@/lib/api";

interface Projection {
    month: number;
    revenue: number;
    users: number;
    cumulativeCash: number;
    monthlyProfit: number;
}

interface FinancialModel {
    monthlyPrice: number;
    conversionRate: number;
    churnRate: number;
    cac: number;
    monthlyBurn: number;
    initialInvestment: number;
    projections: Projection[];
}

export function FinancialDashboard({ projectId }: { projectId: string }) {
    const [model, setModel] = useState<FinancialModel | null>(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    const [assumptions, setAssumptions] = useState({
        monthlyPrice: 0,
        conversionRate: 0,
        churnRate: 0,
        cac: 0,
        monthlyBurn: 0
    });

    const fetchData = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<FinancialModel>(`/projects/${projectId}/financial`, { token });
        if (response.success && response.data) {
            setModel(response.data);
            setAssumptions({
                monthlyPrice: response.data.monthlyPrice,
                conversionRate: response.data.conversionRate,
                churnRate: response.data.churnRate,
                cac: response.data.cac,
                monthlyBurn: response.data.monthlyBurn
            });
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [projectId]);

    const syncWithAI = async () => {
        setSyncing(true);
        const token = getToken();
        if (!token) return;

        await api(`/projects/${projectId}/financial/sync`, { method: "POST", token });
        await fetchData();
        setSyncing(false);
    };

    const handleSliderChange = async (name: string, value: number[]) => {
        const newAssumptions = { ...assumptions, [name]: value[0] };
        setAssumptions(newAssumptions);

        const token = getToken();
        if (!token) return;

        const response = await api<FinancialModel>(`/projects/${projectId}/financial`, {
            method: "PATCH",
            token,
            body: newAssumptions
        });

        if (response.success && response.data) {
            setModel(response.data);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!model) {
        return (
            <div className="border border-dashed border-border p-16 text-center">
                <DollarSign className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                <h3 className="text-lg font-black uppercase mb-2">Build Your Financial Model</h3>
                <p className="max-w-md mx-auto text-muted-foreground font-mono text-sm mb-8">
                    Understand your unit economics and growth projections.
                    Verdict AI will help you estimate realistic pricing and costs.
                </p>
                <Button
                    onClick={syncWithAI}
                    disabled={syncing}
                    className="gap-2 font-mono uppercase tracking-widest bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                >
                    {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                    Generate Initial Model
                </Button>
            </div>
        );
    }

    const projections = model.projections || [];
    const breakEvenMonth = projections.find(p => p.monthlyProfit > 0)?.month;
    const ltv = assumptions.churnRate > 0 ? (assumptions.monthlyPrice / (assumptions.churnRate / 100)) : 0;
    const ltvCacRatio = assumptions.cac > 0 ? (ltv / assumptions.cac) : 0;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-6">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tight">Financial Modeling</h2>
                    <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mt-1">Unit economics and 24-month revenue projections</p>
                </div>
                <Button
                    variant="outline"
                    onClick={syncWithAI}
                    disabled={syncing}
                    className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                >
                    {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                    Refresh AI Assumptions
                </Button>
            </div>

            {/* Key Metrics - Brutalist Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border border-border">
                <div className="p-6 border-r border-b md:border-b-0 border-border">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">LTV / CAC Ratio</p>
                        <TrendingUp className="h-4 w-4 text-destructive" />
                    </div>
                    <p className="text-4xl font-light font-mono">{ltvCacRatio.toFixed(1)}x</p>
                    <p className={`text-xs font-mono uppercase tracking-wider mt-2 ${ltvCacRatio > 3 ? 'text-proceed' : 'text-destructive'}`}>
                        {ltvCacRatio > 3 ? "Healthy economics" : "Needs validation"}
                    </p>
                </div>
                <div className="p-6 border-r border-b md:border-b-0 border-border">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Break-even Month</p>
                        <Target className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-4xl font-light font-mono">{breakEvenMonth ? `M${breakEvenMonth}` : "N/A"}</p>
                    <p className="text-xs font-mono uppercase tracking-wider mt-2 text-muted-foreground">Based on current assumptions</p>
                </div>
                <div className="p-6 border-r border-border">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Year 1 Revenue</p>
                        <ArrowUpRight className="h-4 w-4 text-proceed" />
                    </div>
                    <p className="text-4xl font-light font-mono">${projections[11]?.revenue.toLocaleString()}</p>
                    <p className="text-xs font-mono uppercase tracking-wider mt-2 text-muted-foreground">Projected MRR at Month 12</p>
                </div>
                <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Monthly Burn</p>
                        <Activity className="h-4 w-4 text-destructive" />
                    </div>
                    <p className="text-4xl font-light font-mono">${assumptions.monthlyBurn.toLocaleString()}</p>
                    <p className="text-xs font-mono uppercase tracking-wider mt-2 text-muted-foreground">Baseline fixed costs</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Assumptions Panel - Brutalist */}
                <div className="border border-destructive">
                    <div className="p-6 border-b border-destructive">
                        <h3 className="text-base font-black uppercase">Assumptions</h3>
                        <p className="text-xs font-mono text-muted-foreground mt-1">Adjust sliders to see real-time impact</p>
                    </div>
                    <div className="p-6 space-y-8">
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-mono uppercase tracking-wider text-xs text-muted-foreground">Monthly Price</label>
                                <span className="font-mono font-bold">${assumptions.monthlyPrice}</span>
                            </div>
                            <Slider
                                value={[assumptions.monthlyPrice]}
                                max={500}
                                step={1}
                                onValueChange={(v: number[]) => handleSliderChange('monthlyPrice', v)}
                                className="[&_[role=slider]]:rounded-none"
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-mono uppercase tracking-wider text-xs text-muted-foreground">Conversion Rate</label>
                                <span className="font-mono font-bold">{assumptions.conversionRate}%</span>
                            </div>
                            <Slider
                                value={[assumptions.conversionRate]}
                                max={10}
                                step={0.1}
                                onValueChange={(v: number[]) => handleSliderChange('conversionRate', v)}
                                className="[&_[role=slider]]:rounded-none"
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-mono uppercase tracking-wider text-xs text-muted-foreground">Monthly Churn</label>
                                <span className="font-mono font-bold">{assumptions.churnRate}%</span>
                            </div>
                            <Slider
                                value={[assumptions.churnRate]}
                                max={20}
                                step={0.5}
                                onValueChange={(v: number[]) => handleSliderChange('churnRate', v)}
                                className="[&_[role=slider]]:rounded-none"
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-mono uppercase tracking-wider text-xs text-muted-foreground">CAC</label>
                                <span className="font-mono font-bold">${assumptions.cac}</span>
                            </div>
                            <Slider
                                value={[assumptions.cac]}
                                max={500}
                                step={5}
                                onValueChange={(v: number[]) => handleSliderChange('cac', v)}
                                className="[&_[role=slider]]:rounded-none"
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-mono uppercase tracking-wider text-xs text-muted-foreground">Monthly Fixed Burn</label>
                                <span className="font-mono font-bold">${assumptions.monthlyBurn.toLocaleString()}</span>
                            </div>
                            <Slider
                                value={[assumptions.monthlyBurn]}
                                max={10000}
                                step={100}
                                onValueChange={(v: number[]) => handleSliderChange('monthlyBurn', v)}
                                className="[&_[role=slider]]:rounded-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Main Charts - Brutalist */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="border border-border">
                        <div className="p-6 border-b border-border flex items-center gap-3">
                            <BarChart3 className="h-4 w-4 text-destructive" />
                            <h3 className="text-base font-black uppercase">Revenue Growth & Cash Flow</h3>
                        </div>
                        <div className="p-6">
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={projections}>
                                        <defs>
                                            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.1} />
                                                <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                        <XAxis
                                            dataKey="month"
                                            tickFormatter={(v) => `M${v}`}
                                            fontSize={10}
                                            tickLine={false}
                                            axisLine={false}
                                            fontFamily="monospace"
                                        />
                                        <YAxis
                                            fontSize={10}
                                            tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                                            tickLine={false}
                                            axisLine={false}
                                            fontFamily="monospace"
                                        />
                                        <Tooltip
                                            formatter={(value: any) => [`$${value.toLocaleString()}`]}
                                            labelFormatter={(l) => `Month ${l}`}
                                            contentStyle={{ borderRadius: '0', border: '1px solid hsl(var(--border))', fontFamily: 'monospace' }}
                                        />
                                        <Area
                                            name="Revenue"
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="hsl(var(--destructive))"
                                            strokeWidth={2}
                                            fillOpacity={1}
                                            fill="url(#colorRev)"
                                        />
                                        <Area
                                            name="Monthly Profit"
                                            type="monotone"
                                            dataKey="monthlyProfit"
                                            stroke="hsl(var(--proceed))"
                                            strokeWidth={2}
                                            fillOpacity={0}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="border border-border">
                        <div className="p-6 border-b border-border flex items-center gap-3">
                            <Users className="h-4 w-4 text-destructive" />
                            <h3 className="text-base font-black uppercase">User Accumulation</h3>
                        </div>
                        <div className="p-6">
                            <div className="h-[150px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={projections}>
                                        <XAxis
                                            dataKey="month"
                                            tickFormatter={(v) => `M${v}`}
                                            fontSize={10}
                                            tickLine={false}
                                            axisLine={false}
                                            fontFamily="monospace"
                                        />
                                        <YAxis hide />
                                        <Tooltip
                                            formatter={(value: any) => [`${value.toLocaleString()} users`]}
                                            labelFormatter={(l) => `Month ${l}`}
                                            cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }}
                                            contentStyle={{ borderRadius: '0', border: '1px solid hsl(var(--border))', fontFamily: 'monospace' }}
                                        />
                                        <Bar
                                            dataKey="users"
                                            fill="hsl(var(--destructive))"
                                            radius={[0, 0, 0, 0]}
                                            opacity={0.4}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Note - Brutalist */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono uppercase tracking-wider border border-dashed border-border p-4">
                <ChevronRight className="h-3 w-3" />
                <span>Verdict AI uses industry-standard SaaS benchmarks for your sector to provide these initial estimates. However, every startup is unique—adjust the sliders to reflect your specific operation.</span>
            </div>
        </div>
    );
}
