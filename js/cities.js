/**
 * ============================================================================
 * CATÁLOGO DE MUNICIPIOS DEL ESTADO DE HIDALGO (js/cities.js)
 * ============================================================================
 * Define el arreglo global `HIDALGO_CITIES` sin depender de módulos ES6
 * (`type="module"`), lo que permite ejecutar el proyecto tanto en servidor web
 * como abriendo `index.html` directamente desde el sistema de archivos.
 *
 * Estructura de cada objeto municipal:
 * - id:               Identificador único (slug) del municipio.
 * - name:             Nombre oficial mostrado en el dashboard.
 * - region:           Región geocultural de Hidalgo y referencia icónica.
 * - lat / lon:        Coordenadas geográficas reales para Open-Meteo API.
 * - image:            Ruta local esperada en la carpeta `images/`.
 * - fallbackImage:    Fotografía pública en Wikimedia Commons como respaldo
 *                     automático si el archivo local aún no existe.
 * - fallbackGradient: Degradado CSS temático si no hay conexión a imágenes.
 * ============================================================================
 */

window.HIDALGO_CITIES = [
  {
    id: 'pachuca',
    name: 'Pachuca de Soto',
    region: 'Capital del Estado • Reloj Monumental',
    lat: 20.1011,
    lon: -98.7591,
    image: 'images/pachuca.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Reloj_Monumental,_Pachuca,_Hidalgo,_M%C3%A9xico,_2013-10-10,_DD_02.JPG?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 48%, #0ea5e9 100%)'
  },
  {
    id: 'ixmiquilpan',
    name: 'Ixmiquilpan',
    region: 'Valle del Mezquital • Corazón Hñähñu',
    lat: 20.4833,
    lon: -99.2167,
    image: 'images/ixmiquilpan.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Ixmiquilpan,_Hidalgo_02.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #1c1917 0%, #78350f 52%, #d97706 100%)'
  },
  {
    id: 'tulancingo',
    name: 'Tulancingo de Bravo',
    region: 'Valle de Tulancingo • Catedral Metropolitana',
    lat: 20.0833,
    lon: -98.3667,
    image: 'images/tulancingo.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Tulancingo.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #065f46 50%, #0284c7 100%)'
  },
  {
    id: 'tula',
    name: 'Tula de Allende',
    region: 'Región Tolteca • Zona Arqueológica',
    lat: 20.0533,
    lon: -99.3436,
    image: 'images/tula.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Los_Atlantes_de_Tula.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 48%, #b45309 100%)'
  },
  {
    id: 'real-del-monte',
    name: 'Mineral del Monte (Real del Monte)',
    region: 'Comarca Minera • Pueblo Mágico',
    lat: 20.1394,
    lon: -98.6725,
    image: 'images/real-del-monte.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Mineral_del_Monte.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #334155 50%, #475569 100%)'
  },
  {
    id: 'huasca',
    name: 'Huasca de Ocampo',
    region: 'Corredor de la Montaña • Prismas Basálticos',
    lat: 20.2028,
    lon: -98.5767,
    image: 'images/huasca.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Prismas_Bas%C3%A1lticos,_Huasca_de_Ocampo,_Hidalgo,_M%C3%A9xico,_2013-10-10,_DD_42.JPG?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #022c22 0%, #047857 52%, #0f766e 100%)'
  },
  {
    id: 'actopan',
    name: 'Actopan',
    region: 'Valle del Mezquital • Ex Convento de San Nicolás',
    lat: 20.2683,
    lon: -98.9436,
    image: 'images/actopan.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Actopan,_Hidalgo,_M%C3%A9xico._001.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #27272a 0%, #9a3412 52%, #ca8a04 100%)'
  },
  {
    id: 'huejutla',
    name: 'Huejutla de Reyes',
    region: 'Huasteca Hidalguense • Clima Cálido Húmedo',
    lat: 21.14,
    lon: -98.4194,
    image: 'images/huejutla.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Huejutla01.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #064e3b 0%, #15803d 50%, #0d9488 100%)'
  },
  {
    id: 'tizayuca',
    name: 'Tizayuca',
    region: 'Valle de Tizayuca • Zona Metropolitana Sur',
    lat: 19.8406,
    lon: -98.9797,
    image: 'images/tizayuca.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Tizayuca.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 52%, #38bdf8 100%)'
  },
  {
    id: 'tepeji',
    name: 'Tepeji del Río',
    region: 'Región Tula-Tepeji • Sierra y Presa Requena',
    lat: 19.9039,
    lon: -99.3414,
    image: 'images/tepeji.jpg',
    fallbackImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Tepeji_del_R%C3%ADo,_Hidalgo_(M%C3%A9xico)._01.jpg?width=1600',
    fallbackGradient: 'linear-gradient(135deg, #172554 0%, #1e40af 48%, #0f766e 100%)'
  }
];
