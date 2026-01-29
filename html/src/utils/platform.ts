export interface PlatformInfo {
    isIOS: boolean;
    isMobile: boolean;
}

export function detectPlatform(): PlatformInfo {
    const ua = navigator.userAgent;
    const isIOS =
        /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMobile = isIOS || /Android/i.test(ua);
    return { isIOS, isMobile };
}
