import "styled-components";
import "styled-components/native";
import { lightTheme } from "./Theme";

type ThemeType = typeof lightTheme;

declare module "styled-components" {
  export interface DefaultTheme extends ThemeType {}
}

declare module "styled-components/native" {
  export interface DefaultTheme extends ThemeType {}
}
