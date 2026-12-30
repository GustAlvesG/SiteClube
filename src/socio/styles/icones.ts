import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";

/** O CSS dos ícones entra pelo layout; sem isto a biblioteca o injetaria de novo e os ícones piscariam gigantes. */
config.autoAddCss = false;
