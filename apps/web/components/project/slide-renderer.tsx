import { ThemeConfig } from "@/lib/pitch-deck-themes";
import { cn } from "@/lib/utils";

interface Slide {
    title: string;
    type: string;
    content: {
        bulletPoints: string[];
        text: string;
    };
}

interface SlideRendererProps {
    slide: Slide;
    theme: ThemeConfig;
    aspectRatio?: string; // default aspect-video
}

export function SlideRenderer({ slide, theme, aspectRatio = "aspect-video" }: SlideRendererProps) {
    const isTitleSlide = slide.type === 'TITLE';

    // Dynamic styles for hex colors
    const containerStyle = {
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
    };

    const surfaceStyle = {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.secondary + '40', // 25% opacity
    };

    const primaryTextStyle = {
        color: theme.colors.primary,
    };

    return (
        <div
            className={cn(
                "w-full relative overflow-hidden flex flex-col p-8 transition-colors",
                aspectRatio,
                theme.layout.borderRadius
            )}
            style={containerStyle}
        >
            {/* Background Accents based on Theme */}
            {theme.name === 'MODERN_DARK' && (
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            )}
            {theme.name === 'BOLD_VIBRANT' && (
                <div className="absolute bottom-0 left-0 w-full h-2 bg-pink-500 pointer-events-none" />
            )}

            {/* Slide Content */}
            <div className={cn(
                "relative z-10 flex-1 flex flex-col h-full",
                isTitleSlide ? "justify-center items-center text-center" : ""
            )}>
                {/* Header */}
                <div className={cn(
                    "mb-6",
                    !isTitleSlide && theme.layout.titleAlign === 'center' ? "text-center" : "text-left"
                )}>
                    {/* Slide Type / Tag */}
                    {!isTitleSlide && (
                        <span
                            className="text-xs font-mono uppercase tracking-widest opacity-60 mb-2 block"
                            style={{ color: theme.colors.secondary }}
                        >
                            {slide.type.replace('_', ' ')}
                        </span>
                    )}

                    {/* Main Title */}
                    <h3
                        className={cn("text-2xl", theme.fonts.heading)}
                        style={isTitleSlide ? { ...primaryTextStyle, fontSize: '2.5rem' } : primaryTextStyle}
                    >
                        {slide.title}
                    </h3>
                </div>

                {/* Body Content */}
                <div className={cn(
                    "flex-1 space-y-6",
                    theme.layout.contentAlign === 'center' && "flex flex-col items-center"
                )}>
                    {slide.content.text && (
                        <p className={cn("text-lg", theme.fonts.body)}>
                            {slide.content.text}
                        </p>
                    )}

                    {slide.content.bulletPoints && slide.content.bulletPoints.length > 0 && (
                        <div
                            className={cn(
                                "p-6 border rounded-xl w-full",
                                theme.layout.contentAlign === 'center' ? "max-w-md" : ""
                            )}
                            style={surfaceStyle}
                        >
                            <ul className="space-y-3">
                                {slide.content.bulletPoints.map((point, i) => (
                                    <li key={i} className={cn("flex items-start gap-3", theme.fonts.body)}>
                                        <span className="mt-1.5 shrink-0">
                                            {theme.layout.bulletStyle === 'arrow' && (
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.colors.primary }}>
                                                    <path d="M5 12h14m-7-7 7 7-7 7" />
                                                </svg>
                                            )}
                                            {theme.layout.bulletStyle === 'check' && (
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.colors.primary }}>
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            )}
                                            {theme.layout.bulletStyle === 'default' && (
                                                <div className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                                            )}
                                        </span>
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer / Branding */}
            {!isTitleSlide && (
                <div className="absolute bottom-4 right-6 opacity-30 text-xs font-mono">
                    VERDICT GENERATED
                </div>
            )}
        </div>
    );
}
