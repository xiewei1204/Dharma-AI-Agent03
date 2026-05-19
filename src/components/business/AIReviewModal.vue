// Global styles for the application

body {
    margin: 0;
    font-family: 'Noto Serif SC', serif;
    background-color: #F9F8F4; // 宣纸白
    color: #2D2D2D; // 檀木黑
    line-height: 1.6;
}

h1, h2, h3, h4, h5, h6 {
    margin: 0;
    color: #8C7355; // 禅金棕
}

a {
    text-decoration: none;
    color: #8C7355; // 禅金棕
    &:hover {
        text-decoration: underline;
    }
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}

button {
    cursor: pointer;
    border: none;
    border-radius: 4px;
    padding: 10px 15px;
    background-color: #8C7355; // 禅金棕
    color: white;
    transition: background-color 0.3s;
    
    &:hover {
        background-color: darken(#8C7355, 10%);
    }
}

img {
    max-width: 100%;
    height: auto;
}

ul {
    list-style-type: none;
    padding: 0;
}

li {
    margin: 5px 0;
}