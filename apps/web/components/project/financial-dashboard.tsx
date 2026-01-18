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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
            <Card className="bg-muted/30 border-dashed">
                <CardContent className="py-12 text-center">
                    <DollarSign className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                    <h3 className="text-lg font-medium mb-2">Build Your Financial Model</h3>
                    <p className="max-w-md mx-auto text-muted-foreground mb-6 text-sm">
                        Understand your unit economics and growth projections.
                        Verdict AI will help you estimate realistic pricing and costs.
                    </p>
                    <Button onClick={syncWithAI} disabled={syncing} className="gap-2">
                        {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                        Generate Initial Model
                    </Button>
                </CardContent>
            </Card>
        );
    }

    const projections = model.projections || [];
    const breakEvenMonth = projections.find(p => p.monthlyProfit > 0)?.month;
    const ltv = assumptions.churnRate > 0 ? (assumptions.monthlyPrice / (assumptions.churnRate / 100)) : 0;
    const ltvCacRatio = assumptions.cac > 0 ? (ltv / assumptions.cac) : 0;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold">Financial Modeling</h2>
                    <p className="text-sm text-muted-foreground">Unit economics and 24-month revenue projections</p>
                </div>
                <Button variant="outline" size="sm" onClick={syncWithAI} disabled={syncing} className="gap-2">
                    {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                    Refresh AI Assumptions
                </Button>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-primary/5 border-primary/10">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between space-y-0 pb-2">
                            <p className="text-sm font-medium">LTV / CAC Ratio</p>
                            <TrendingUp className="h-4 w-4 text-primary" />
                        </div>
                        <div className="text-2xl font-bold">{ltvCacRatio.toFixed(1)}x</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {ltvCacRatio > 3 ? "Healthy economics" : "Needs validation"}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between space-y-0 pb-2">
                            <p className="text-sm font-medium">Break-even Month</p>
                            <Target className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="text-2xl font-bold">{breakEvenMonth ? `Month ${breakEvenMonth}` : "N/A"}</div>
                        <p className="text-xs text-muted-foreground mt-1">Based on current assumptions</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between space-y-0 pb-2">
                            <p className="text-sm font-medium">Year 1 Revenue</p>
                            <ArrowUpRight className="h-4 w-4 text-green-600" />
                        </div>
                        <div className="text-2xl font-bold">${projections[11]?.revenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-1">Projected MRR at Month 12</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between space-y-0 pb-2">
                            <p className="text-sm font-medium">Monthly Burn</p>
                            <Activity className="h-4 w-4 text-red-600" />
                        </div>
                        <div className="text-2xl font-bold">${assumptions.monthlyBurn.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-1">Baseline fixed costs</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Assumptions Panel */}
                <Card className="lg:col-span-1 border-primary/20 bg-primary/20">
                    <CardHeader>
                        <CardTitle className="text-base">Assumptions</CardTitle>
                        <CardDescription>Adjust sliders to see real-time impact</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-medium">Monthly Price</label>
                                <span className="text-primary font-bold">${assumptions.monthlyPrice}</span>
                            </div>
                            <Slider
                                value={[assumptions.monthlyPrice]}
                                max={500}
                                step={1}
                                onValueChange={(v: number[]) => handleSliderChange('monthlyPrice', v)}
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-medium">Conversion Rate</label>
                                <span className="text-primary font-bold">{assumptions.conversionRate}%</span>
                            </div>
                            <Slider
                                value={[assumptions.conversionRate]}
                                max={10}
                                step={0.1}
                                onValueChange={(v: number[]) => handleSliderChange('conversionRate', v)}
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-medium">Monthly Churn</label>
                                <span className="text-primary font-bold">{assumptions.churnRate}%</span>
                            </div>
                            <Slider
                                value={[assumptions.churnRate]}
                                max={20}
                                step={0.5}
                                onValueChange={(v: number[]) => handleSliderChange('churnRate', v)}
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-medium">CAC</label>
                                <span className="text-primary font-bold">${assumptions.cac}</span>
                            </div>
                            <Slider
                                value={[assumptions.cac]}
                                max={500}
                                step={5}
                                onValueChange={(v: number[]) => handleSliderChange('cac', v)}
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <label className="font-medium">Monthly Fixed Burn</label>
                                <span className="text-primary font-bold">${assumptions.monthlyBurn.toLocaleString()}</span>
                            </div>
                            <Slider
                                value={[assumptions.monthlyBurn]}
                                max={10000}
                                step={100}
                                onValueChange={(v: number[]) => handleSliderChange('monthlyBurn', v)}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Main Charts */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-primary" />
                                Revenue Growth & Cash Flow
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={projections}>
                                        <defs>
                                            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
                                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                                        <XAxis
                                            dataKey="month"
                                            tickFormatter={(v) => `M${v}`}
                                            fontSize={10}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <YAxis
                                            fontSize={10}
                                            tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <Tooltip
                                            formatter={(value: any) => [`$${value.toLocaleString()}`]}
                                            labelFormatter={(l) => `Month ${l}`}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                        />
                                        <Area
                                            name="Revenue"
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="hsl(var(--primary))"
                                            strokeWidth={2}
                                            fillOpacity={1}
                                            fill="url(#colorRev)"
                                        />
                                        <Area
                                            name="Monthly Profit"
                                            type="monotone"
                                            dataKey="monthlyProfit"
                                            stroke="#10b981"
                                            strokeWidth={2}
                                            fillOpacity={0}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Users className="h-4 w-4 text-primary" />
                                User Accumulation
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[150px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={projections}>
                                        <XAxis
                                            dataKey="month"
                                            tickFormatter={(v) => `M${v}`}
                                            fontSize={10}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <YAxis hide />
                                        <Tooltip
                                            formatter={(value: any) => [`${value.toLocaleString()} users`]}
                                            labelFormatter={(l) => `Month ${l}`}
                                            cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }}
                                        />
                                        <Bar
                                            dataKey="users"
                                            fill="hsl(var(--primary))"
                                            radius={[4, 4, 0, 0]}
                                            opacity={0.3}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Separator />

            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg border border-dashed">
                <ChevronRight className="h-3 w-3" />
                <span>Verdict AI uses industry-standard SaaS benchmarks for your sector to provide these initial estimates. However, every startup is unique—adjust the sliders to reflect your specific operation.</span>
            </div>
        </div>
    );
}
