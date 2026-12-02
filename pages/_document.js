import Document, { Html, Head, Main, NextScript } from "next/document";

export default class DealMineDocument extends Document {
  static async getInitialProps(context) {
    const initialProps = await Document.getInitialProps(context);

    return {
      ...initialProps,
      locale: context.locale || context.defaultLocale || "en",
    };
  }

  render() {
    return (
      <Html lang={this.props.locale}>
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
        <link rel="icon" href="/favicon.ico" sizes="any" />

        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />

        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
      </Html>
    );
  }
}
