import "./categories.scss";
import LocalPizzaIcon from "@mui/icons-material/LocalPizza";
import { categories } from "../../data/categories";

const Categories = () => {

  return (
    <div className="categories">
      <div className="categoriesContainer">
        <ul className="categories">
          {categories.map((category) => (
              <div className="categoryItem" key={category.id}>
                <li>
                  <LocalPizzaIcon className="icon" />
                </li>
                <p className="categoryTitle">{category.name}</p>
              </div>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Categories;
