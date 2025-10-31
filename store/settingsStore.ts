import { create } from 'zustand';

const DEFAULT_LOGIN_IMAGE = 'https://cdn.discordapp.com/attachments/1383264716536680462/1424262639520977080/image.png?ex=69039c32&is=69024ab2&hm=04da68da10bfe2507a18d0134d9aaba29d4f853c4f8a5ee1a40d90a1c3928fc4&';
const DEFAULT_LOGIN_LOGO = 'https://cdn.discordapp.com/attachments/1383264716536680462/1427749081593286839/Diseno_sin_titulo_32.png?ex=6903c4f3&is=69027373&hm=49dc6f6d2ad8e6b53d1369a17d340af93608671b3cdc8ab6d1a5aba26c6a477f&';
const DEFAULT_SIDEBAR_LOGO = 'https://cdn.discordapp.com/attachments/1383264716536680462/1426779845773230160/787887.png?ex=69038a07&is=69023887&hm=ef10e665e4499678dbef975f62efc21f285111d459cd8b476948f8af5ed569c6&';
const DEFAULT_CARNET_PATTERN = '/assets/images/carnet-pattern.png';

interface GradientColors {
  from: string;
  to: string;
}

interface SettingsState {
  loginImageUrl: string;
  loginLogoUrl: string;
  sidebarLogoUrl: string;
  carnetPatternUrl: string;
  carnetHeaderGradientInicial: GradientColors;
  carnetHeaderGradientPrimaria: GradientColors;
  carnetHeaderGradientSecundaria: GradientColors;
  uiFontFamily: string;
  carnetFontFamily: string;
  setLoginImageUrl: (url: string) => void;
  setLoginLogoUrl: (url: string) => void;
  setSidebarLogoUrl: (url: string) => void;
  setCarnetPatternUrl: (url: string) => void;
  setCarnetHeaderGradient: (level: 'Inicial' | 'Primaria' | 'Secundaria', colors: GradientColors) => void;
  setUiFontFamily: (font: string) => void;
  setCarnetFontFamily: (font: string) => void;
}

const getInitialValue = (key: string, defaultValue: any): any => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Failed to read ${key} from localStorage`, error);
    return defaultValue;
  }
};

const setPersistentValue = (key: string, value: any, defaultValue?: any) => {
  try {
    const valueToStore = value || defaultValue;
    localStorage.setItem(key, JSON.stringify(valueToStore));
    return valueToStore;
  } catch (error) {
    console.error(`Failed to save ${key} to localStorage`, error);
    return value; // return original value on error
  }
};

export const useSettingsStore = create<SettingsState>((set) => ({
  loginImageUrl: getInitialValue('settings:login-image-url', DEFAULT_LOGIN_IMAGE),
  loginLogoUrl: getInitialValue('settings:login-logo-url', DEFAULT_LOGIN_LOGO),
  sidebarLogoUrl: getInitialValue('settings:sidebar-logo-url', DEFAULT_SIDEBAR_LOGO),
  carnetPatternUrl: getInitialValue('settings:carnet-pattern-url', DEFAULT_CARNET_PATTERN),
  carnetHeaderGradientInicial: getInitialValue('settings:carnet-gradient-inicial', { from: '#e4ca40', to: '#d4b828' }),
  carnetHeaderGradientPrimaria: getInitialValue('settings:carnet-gradient-primaria', { from: '#fc0002', to: '#c6161b' }),
  carnetHeaderGradientSecundaria: getInitialValue('settings:carnet-gradient-secundaria', { from: '#117982', to: '#0b3e42' }),
  uiFontFamily: getInitialValue('settings:ui-font-family', 'Poppins'),
  carnetFontFamily: getInitialValue('settings:carnet-font', 'Chau Philomene One'),

  setLoginImageUrl: (url: string) => {
    const newUrl = setPersistentValue('settings:login-image-url', url, DEFAULT_LOGIN_IMAGE);
    set({ loginImageUrl: newUrl });
  },

  setLoginLogoUrl: (url: string) => {
    const newUrl = setPersistentValue('settings:login-logo-url', url, DEFAULT_LOGIN_LOGO);
    set({ loginLogoUrl: newUrl });
  },

  setSidebarLogoUrl: (url: string) => {
    const newUrl = setPersistentValue('settings:sidebar-logo-url', url, DEFAULT_SIDEBAR_LOGO);
    set({ sidebarLogoUrl: newUrl });
  },

  setCarnetPatternUrl: (url: string) => {
    const newUrl = setPersistentValue('settings:carnet-pattern-url', url, DEFAULT_CARNET_PATTERN);
    set({ carnetPatternUrl: newUrl });
  },
  
  setCarnetHeaderGradient: (level, colors) => {
    const keyMap = {
      'Inicial': 'carnetHeaderGradientInicial',
      'Primaria': 'carnetHeaderGradientPrimaria',
      'Secundaria': 'carnetHeaderGradientSecundaria',
    };
    const storageKey = `settings:carnet-gradient-${level.toLowerCase()}`;
    const newColors = setPersistentValue(storageKey, colors);
    set({ [keyMap[level]]: newColors });
  },

  setUiFontFamily: (font) => {
    const newFont = setPersistentValue('settings:ui-font-family', font, 'Poppins');
    set({ uiFontFamily: newFont });
  },

  setCarnetFontFamily: (font) => {
    const newFont = setPersistentValue('settings:carnet-font', font, 'Chau Philomene One');
    set({ carnetFontFamily: newFont });
  },
}));