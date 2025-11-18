export type TypographyVariant =
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'p'
    | 'body'
    | 'bodyXs'

export type FontWeightName =  '600' | '500' | '400';

export const FontFamilies = {
    bodyRegular: 'LuckiestGuy-Regular',
} as const;

export type TypographyStyle = {
    fontFamily: string;
    fontSize: number;
    lineHeight?: number;
    letterSpacing?: number;
    fontWeight?: FontWeightName;
};

export const Typography: Record<TypographyVariant, TypographyStyle> = {
    h1: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 28,
        lineHeight: 38,
        letterSpacing: -0.30,
        fontWeight: '600',
    },
    h2: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 24,
        lineHeight: 30,
        letterSpacing: -0.25,
        fontWeight: '600',
    },
    h3: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 20,
        lineHeight: 21,
        letterSpacing: -0.20,
        fontWeight: '600',
    },
    h4: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 18,
        lineHeight: 20,
        letterSpacing: -0.15,
        fontWeight: '500',
    },
    h5: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 16,
        lineHeight: 20,
        letterSpacing: -0.10,
        fontWeight: '500',
    },
    h6: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: -0.10,
        fontWeight: '500',
    },
    p: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: -0.10,
        fontWeight: '400',
    },
    body: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 13,
        lineHeight: 18,
        letterSpacing: -0.05,
        fontWeight: '400',
    },
    bodyXs: {
        fontFamily: FontFamilies.bodyRegular,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: -0.05,
        fontWeight: '400',
    },
};


