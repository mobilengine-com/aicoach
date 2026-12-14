// typescript: don't complain about importing image files
declare module '*.svg' {
  const content: string;
  export default content;
}
declare module '*.png' {
  const content: string;
  export default content;
}
declare module '*.jpg' {
  const content: string;
  export default content;
}
declare module '*.jpeg' {
  const content: string;
  export default content;
}
declare module '*.css';

// these are defined by Vite, see the 'define' sections
declare const __APP_NAME__: string;
declare const __APP_VERSION__: string;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const __DATADOG_CONFIG__: any;