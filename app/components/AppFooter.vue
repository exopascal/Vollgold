<template>
  <footer id="termin" class="relative z-2 flex flex-wrap justify-between gap-8 bg-mauve-700 px-5 py-12 md:px-rahmen text-[.9375rem] text-on-mauve-700 [&_p]:text-on-mauve-700 [&_:is(a,button)]:focus-visible:outline-2 [&_:is(a,button)]:focus-visible:outline-offset-2 [&_:is(a,button)]:focus-visible:outline-on-mauve-700">
    <div><b class="font-display text-[1.75rem] leading-none font-normal">Vollgold</b><p>Goldschmiede · Familienbetrieb seit 1955</p><p><NuxtLink class="underline" to="/familie-vollgold">Familie Vollgold</NuxtLink></p></div>
    <div><p>Burgdorf &amp; Burgwedel bei Hannover</p><p><a class="underline" href="#">Termin vereinbaren</a></p><p><NuxtLink class="underline" :to="KONFIGURATOR_PFAD">Meinen Ring konfigurieren</NuxtLink></p></div>
    <div><p><NuxtLink class="underline" to="/styleguide">Styleguide</NuxtLink> · <a class="underline" href="#">Impressum</a> · <a class="underline" href="#">Datenschutz</a> · <button type="button" class="cursor-pointer underline" @click="$consent?.show()">Cookie-Einstellungen</button></p></div>
  </footer>
</template>
