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
      </Html>
    );
  }
}
