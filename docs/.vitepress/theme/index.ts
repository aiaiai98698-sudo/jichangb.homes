import { defineAsyncComponent } from 'vue';
import type { Theme } from 'vitepress';
import Layout from './Layout.vue';
import AffiliateCTA from './components/AffiliateCTA.vue';
import FeaturedBrand from './components/FeaturedBrand.vue';
import RankingBoard from './components/RankingBoard.vue';
import SearchDialog from './components/SearchDialog.vue';
import './styles/tokens.css';
import './styles/editorial.css';

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('AffiliateCTA', AffiliateCTA);
    app.component('FeaturedBrand', FeaturedBrand);
    app.component('RankingBoard', RankingBoard);
    app.component('SearchDialog', SearchDialog);
    app.component(
      'RankingEdition',
      defineAsyncComponent(() => import('./components/RankingEdition.vue'))
    );
    app.component(
      'PlanPriceTable',
      defineAsyncComponent(() => import('./components/PlanPriceTable.vue'))
    );
    app.component(
      'TrafficCostChart',
      defineAsyncComponent(() => import('./components/TrafficCostChart.vue'))
    );
    app.component(
      'EvidenceGallery',
      defineAsyncComponent(() => import('./components/EvidenceGallery.vue'))
    );
    app.component(
      'BrandDirectory',
      defineAsyncComponent(() => import('./components/BrandDirectory.vue'))
    );
    app.component(
      'BrandCompare',
      defineAsyncComponent(() => import('./components/BrandCompare.vue'))
    );
    app.component(
      'BudgetCalculator',
      defineAsyncComponent(() => import('./components/BudgetCalculator.vue'))
    );
    app.component(
      'CompatibilityMatrix',
      defineAsyncComponent(() => import('./components/CompatibilityMatrix.vue'))
    );
    app.component(
      'ShortDramaCost',
      defineAsyncComponent(() => import('./components/ShortDramaCost.vue'))
    );
    app.component(
      'EntityCatalog',
      defineAsyncComponent(() => import('./components/EntityCatalog.vue'))
    );
  },
} satisfies Theme;
