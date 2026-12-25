<template>
  <div class="site">
    <Html lang="en" />
    <Meta name="twitter:card" content="summary_large_image" />
    <NuxtLoadingIndicator color="var(--sign)" :height="2" />
    <AppNavbar />
    <slot />
    <AppFooter />
  </div>
</template>
