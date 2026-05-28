import { HomePage } from "../pageobjects/HomePage";
import { LoginPage } from "../pageobjects/LoginPage";
import { CategoriasPage } from "../pageobjects/CategoriasPage";
import { PerfilPage } from "../pageobjects/PerfilPage";
import { FavoritosPage } from "../pageobjects/FavoritosPage";

describe('Teste Login e Perfil', () => {
    it('Adiciona produto em favoritos e valida adição', async () => {
        const homePage = new HomePage();
        const loginPage = new LoginPage();
        const categoriaPage = new CategoriasPage();
        const perfilPage = new PerfilPage();
        const favoritosPage = new FavoritosPage();

        await homePage.ativarApp();
        await homePage.abrirPerfil();

        await loginPage.logar(process.env.CLIENT_USER!, process.env.CLIENT_PASSWORD!);
        await homePage.abrirCategorias();
        await homePage.fechaBanner();

        await categoriaPage.clickRoupas();
        await categoriaPage.abrirCamisetas();
        // await categoriaPage.selecionarTipo();
        await categoriaPage.selecionarProduto("Camisa Manga Longa Slim Poliviscose de Bambu Stretch Branco")
        await categoriaPage.adicionarItemFavoritos();
        await categoriaPage.voltar();
        await categoriaPage.voltar();

        await homePage.abrirPerfil();

        await perfilPage.abrirFavoritos();

        await favoritosPage.validaElememnto("Camisa Manga Longa Slim Poliviscose de Bambu Stretch Branco");
        await favoritosPage.tirarSelecaoItem();

        await categoriaPage.voltar();

        await homePage.abrirPerfil();
        await perfilPage.logout();
        await perfilPage.confirmarLogout();
    });

});
