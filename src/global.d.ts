//lets me import html as strings directly, as defined in my esbuild!! so cool!!!
declare module '*.html' {
  const contents: string;
  export default contents;
}