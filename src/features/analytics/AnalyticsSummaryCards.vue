Here are the contents for the `package.json` file based on the specifications provided:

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
    "element-plus": "^1.0.2",
    "echarts": "^5.0.0",
    "vue": "^3.2.0",
    "vue-i18n": "^9.0.0",
    "vue-router": "^4.0.0",
    "pinia": "^2.0.0",
    "@iconify/vue": "^1.0.0"
  },
  "devDependencies": {
    "@types/node": "^14.14.31",
    "@vitejs/plugin-vue": "^1.9.0",
    "eslint": "^7.20.0",
    "eslint-config-prettier": "^8.3.0",
    "husky": "^7.0.0",
    "lint-staged": "^11.0.0",
    "prettier": "^2.2.1",
    "stylelint": "^14.0.0",
    "vitest": "^0.0.1",
    "playwright": "^1.12.0",
    "vite": "^2.5.0",
    "vue-tsc": "^0.3.0"
  },
  "eslintConfig": {
    "extends": [
      "plugin:vue/vue3-recommended",
      "eslint:recommended"
    ],
    "rules": {
      "vue/no-unused-vars": "warn"
    }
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
  "repository": {
    "type": "git",
    "url": "git+https://github.com/yourusername/zendream-web.git"
  },
  "keywords": [
    "vue",
    "vite",
    "typescript",
    "frontend"
  ],
  "author": "Your Name",
  "license": "MIT",
  "bugs": {
    "url": "https://github.com/yourusername/zendream-web/issues"
  },
  "homepage": "https://github.com/yourusername/zendream-web#readme"
}