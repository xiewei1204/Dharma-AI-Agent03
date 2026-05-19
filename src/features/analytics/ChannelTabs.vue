Here is the content for the `package.json` file based on the specifications provided:

{
  "name": "zendream-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "format": "prettier --write .",
    "test:unit": "vitest",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "axios": "^0.21.1",
    "element-plus": "^1.0.2-beta.54",
    "echarts": "^5.0.2",
    "vue": "^3.2.0",
    "vue-i18n": "^9.0.0",
    "vue-router": "^4.0.0",
    "pinia": "^2.0.0",
    "@iconify/vue": "^1.0.0"
  },
  "devDependencies": {
    "@types/node": "^14.14.31",
    "@vitejs/plugin-vue": "^1.2.0",
    "eslint": "^7.20.0",
    "eslint-config-prettier": "^8.1.0",
    "husky": "^6.0.0",
    "lint-staged": "^10.5.0",
    "prettier": "^2.2.1",
    "stylelint": "^14.0.0",
    "vite": "^2.3.0",
    "vitest": "^0.0.1",
    "playwright": "^1.12.0"
  },
  "eslintConfig": {
    "extends": [
      "plugin:vue/vue3-recommended",
      "eslint:recommended",
      "prettier"
    ]
  },
  "prettier": {
    "singleQuote": true,
    "semi": false
  },
  "stylelint": {
    "extends": "stylelint-config-standard",
    "rules": {
      "indentation": 2,
      "string-quotes": "single"
    }
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}