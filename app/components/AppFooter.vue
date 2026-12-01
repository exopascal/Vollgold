<template>
  <footer id="termin" class="relative z-2 flex flex-wrap justify-between gap-8 bg-mauve-700 px-gutter py-12 text-[.9375rem] text-on-mauve-700">
    <div><b class="font-display text-[1.75rem] leading-none font-normal">Vollgold</b><p>Goldschmiede · Familienbetrieb seit 1955</p></div>
    <div><p>Burgdorf &amp; Burgwedel bei Hannover</p><p><a class="underline" href="#">Termin vereinbaren</a></p></div>
    <div><p><NuxtLink class="underline" to="/styleguide">Styleguide</NuxtLink> · <a class="underline" href="#">Impressum</a> · <a class="underline" href="#">Datenschutz</a> · <button type="button" class="cursor-pointer underline" @click="$consent?.show()">Cookie-Einstellungen</button></p></div>
  </footer>
</template>
