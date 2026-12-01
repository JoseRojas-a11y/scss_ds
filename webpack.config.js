const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

/**
 * Removes empty JS entry artifacts generated when bundling a pure SCSS entrypoint.
 */
class RemoveEmptyJsPlugin {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('RemoveEmptyJsPlugin', (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: 'RemoveEmptyJsPlugin',
          stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE,
        },
        (assets) => {
          for (const assetName of Object.keys(assets)) {
            if (assetName.endsWith('.js') || assetName.endsWith('.js.map')) {
              compilation.deleteAsset(assetName);
            }
          }
        }
      );
    });
  }
}

module.exports = {
  entry: {
    'scss-ds': './src/main.scss',
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  devtool: 'source-map',
  module: {
    rules: [
      {
        test: /\.scss$/i,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: 'css-loader',
            options: {
              sourceMap: true,
            },
          },
          {
            loader: 'sass-loader',
            options: {
              sourceMap: true,
              api: 'modern',
            },
          },
        ],
      },
    ],
  },
  optimization: {
    minimizer: [new CssMinimizerPlugin()],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: 'scss-ds.min.css',
    }),
    new RemoveEmptyJsPlugin(),
  ],
};
