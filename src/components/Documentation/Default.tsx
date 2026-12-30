import { ProductCategory } from "../../types/Product"
import { Business } from "../../types/Product"
import Table from "../Table/Table"

const Default = () => {
  return (
    <div id='default'>
      <Table
        fixed
        caption='Valeurs par défaut'
        noCaption
        headers={["Catégorie", "Accessoires", "Prix", "Type d'entreprise", "Nombre de références"]}
        data={[
          [ProductCategory.CaleçonTissé, "2 boutons en plastique", "4€", Business.WithoutServices, "100 000"],
          [ProductCategory.Chaussettes, "Aucun", "4€", Business.WithoutServices, "100 000"],
          [ProductCategory.Chemise, "11 boutons en plastique", "15€", Business.WithoutServices, "100 000"],
          [ProductCategory.Jean, "1 bouton en métal, 1 zip court", "20€", Business.WithoutServices, "100 000"],
          [ProductCategory.JupeRobe, "1 zip court, 1 bouton en plastique", "15€", Business.WithoutServices, "100 000"],
          [ProductCategory.MaillotDeBain, "1 bouton en plastique", "15€", Business.WithoutServices, "100 000"],
          [
            ProductCategory.ManteauVeste,
            "5 boutons en plastique, 1 zip long",
            "40€",
            Business.WithoutServices,
            "100 000",
          ],
          [ProductCategory.PantalonShort, "1 bouton en métal, 1 zip court", "20€", Business.WithoutServices, "100 000"],
          [ProductCategory.Pull, "5 boutons en plastique", "20€", Business.WithoutServices, "100 000"],
          [ProductCategory.BoxerSlipTricoté, "Aucun", "4€", Business.WithoutServices, "100 000"],
          [ProductCategory.TShirtPolo, "3 boutons en plastique", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.TaieOreiller, "Aucun", "5€", Business.WithoutServices, "100 000"],
          [ProductCategory.HousseProtection, "Aucun", "30€", Business.WithoutServices, "100 000"],
          [ProductCategory.Drap, "Aucun", "14€", Business.WithoutServices, "100 000"],
          [ProductCategory.HousseCouette, "7 boutons en plastique", "25€", Business.WithoutServices, "100 000"],
          [ProductCategory.Couverture, "Aucun", "30€", Business.WithoutServices, "100 000"],
          [ProductCategory.Serviette, "Aucun", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.Peignoir, "Aucun", "20€", Business.WithoutServices, "100 000"],
          [ProductCategory.Tapis, "Aucun", "8€", Business.WithoutServices, "100 000"],
          [ProductCategory.GantToilette, "Aucun", "2€", Business.WithoutServices, "100 000"],
          [ProductCategory.Nappe, "Aucun", "18€", Business.WithoutServices, "100 000"],
          [ProductCategory.ServietteTable, "Aucun", "6€", Business.WithoutServices, "100 000"],
          [ProductCategory.Torchon, "Aucun", "3€", Business.WithoutServices, "100 000"],
          [ProductCategory.Serpillere, "Aucun", "5€", Business.WithoutServices, "100 000"],
          [ProductCategory.Tablier, "1 bouton en plastique", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.GantCuisine, "Aucun", "7€", Business.WithoutServices, "100 000"],
          [ProductCategory.GigoteuseNonRembourree, "1 zip long", "20€", Business.WithoutServices, "100 000"],
          [ProductCategory.Bonnet, "Aucun", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.Casquette, "1 velcro", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.Voile, "Aucun", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.Bandeau, "Aucun", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.Echarpe, "Aucun", "15€", Business.WithoutServices, "100 000"],
          [ProductCategory.CravateEtAccessoiresFormels, "1 attache", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.GantsEtMoufles, "Aucun", "5€", Business.WithoutServices, "100 000"],
          [ProductCategory.Ceinture, "1 boucle et oeillets", "10€", Business.WithoutServices, "100 000"],
          [ProductCategory.ToteBag, "Aucun", "5€", Business.WithoutServices, "100 000"],
        ]}
      />
      <p>
        Pour la part du transport aérien, il découle de l'origine géographique de la confection et du coefficient de
        durabilité. Cette part n'est considérée que lorsque la confection est réalisée hors Europe ou Turquie. (Il est
        considéré que l'entrepôt est en France.) La part de transport aérien (par rapport au transport "aérien +
        terrestre + maritime)" est considérée comme suit pour la valeur par défaut :
      </p>
      <ul>
        <li>Seulement pour le transport entre la confection et l'entrepôt</li>
        <li>
          Si le coefficient de durabilité est supérieur ou égal à 1{" "}
          <ul>
            <li>0% pour les pays situés en Europe ou Turquie,</li>
            <li>33% pour les autres pays.</li>
          </ul>
        </li>
        <li>
          Si le coefficient de durabilité est strictement inférieur à 1{" "}
          <ul>
            <li>0% pour les pays situés en Europe ou Turquie,</li>
            <li>100% pour les autres pays.</li>
          </ul>
        </li>
      </ul>
      <p>
        Le pays de production (et donc de filature) par défaut des matières est toujours la Chine, sauf pour le coton
        recyclé, le polypropène, le nylon et le lin.
      </p>
    </div>
  )
}

export default Default
