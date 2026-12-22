
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

const ThemeContext = createContext(null);

// =====================================
// COMPANY THEME PRESETS
// =====================================

const themeColors = {
    blue: {
        primary: "#2563eb",
        sidebar: "#172554",
        background: "#f4f7fc"
    },
    red: {
        primary: "#dc2626",
        sidebar: "#7f1d1d",
        background: "#fff5f5"
    },
    purple: {
        primary: "#9333ea",
        sidebar: "#581c87",
        background: "#faf5ff"
    },
    green: {
        primary: "#16a34a",
        sidebar: "#14532d",
        background: "#f0fdf4"
    },
    orange: {
        primary: "#ea580c",
        sidebar: "#7c2d12",
        background: "#fff7ed"
    },
    teal: {
        primary: "#0d9488",
        sidebar: "#134e4a",
        background: "#f0fdfa"
    },
    dark: {
        primary: "#475569",
        sidebar: "#1e293b",
        background: "#f1f5f9"
    }
};

// =====================================
// BACKEND API URL
// =====================================

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000";

// =====================================
// THEME PROVIDER
// =====================================

export const ThemeProvider = ({ tenant, children }) => {

    const [theme, setTheme] = useState({
        ...themeColors.blue,
        logo: "",
        companyName: tenant?.companyName || "",
        themeName: "blue"
    });

    const [loading, setLoading] = useState(true);

    // =====================================
    // FETCH COMPANY THEME & BRANDING
    // =====================================

    const refreshTheme = useCallback(async () => {

        if (!tenant?.subdomain) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_BASE_URL}/api/tenants/theme/${tenant.subdomain}`
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message ||
                    "Unable to fetch company theme"
                );
            }

            const themeName = data.theme || "blue";

            const selectedTheme =
                themeColors[themeName] || themeColors.blue;

            const branding = data.branding || {};

            const logoUrl = branding.logoUrl
                ? branding.logoUrl.startsWith("http")
                    ? branding.logoUrl
                    : `${API_BASE_URL}${branding.logoUrl}`
                : "";

            setTheme({
                ...selectedTheme,

                primary:
                    branding.primaryColor ||
                    selectedTheme.primary,

                logo: logoUrl,

                companyName:
                    data.companyName ||
                    tenant.companyName ||
                    "",

                themeName
            });

        } catch (error) {

            console.error(
                "Company Theme Error:",
                error.message
            );

            const themeName = tenant.theme || "blue";

            const selectedTheme =
                themeColors[themeName] || themeColors.blue;

            const fallbackLogo =
                tenant.branding?.logoUrl || "";

            const logoUrl = fallbackLogo
                ? fallbackLogo.startsWith("http")
                    ? fallbackLogo
                    : `${API_BASE_URL}${fallbackLogo}`
                : "";

            setTheme({
                ...selectedTheme,

                primary:
                    tenant.branding?.primaryColor ||
                    selectedTheme.primary,

                logo: logoUrl,

                companyName:
                    tenant.companyName || "",

                themeName
            });

        } finally {
            setLoading(false);
        }

    }, [tenant?.subdomain]);

    // =====================================
    // FETCH THEME WHEN TENANT CHANGES
    // =====================================

    useEffect(() => {
        refreshTheme();
    }, [refreshTheme]);

    // =====================================
    // APPLY THEME TO CSS VARIABLES
    // =====================================

    useEffect(() => {

        const root = document.documentElement;

        root.style.setProperty(
            "--primary-color",
            theme.primary
        );

        root.style.setProperty(
            "--sidebar-color",
            theme.sidebar
        );

        root.style.setProperty(
            "--background-color",
            theme.background
        );

    }, [theme]);

    // =====================================
    // PROVIDER
    // =====================================

    return (
        <ThemeContext.Provider
            value={{
                theme,
                loading,
                logo: theme.logo,
                companyName: theme.companyName,
                refreshTheme
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};

// =====================================
// CUSTOM HOOK
// =====================================

export const useTheme = () => {

    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error(
            "useTheme must be used inside ThemeProvider"
        );
    }

    return context;
};
