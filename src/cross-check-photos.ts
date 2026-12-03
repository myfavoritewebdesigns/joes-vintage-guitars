import type { ImageMetadata } from 'astro';
import pots from './assets/pots/gibson-1969-cts-pot-code.jpg';
import knobs from './assets/knobs/1956-gibson-les-paul-bonnet-knob.jpg';
import tuners from './assets/tuners/1966-gibson-es-335-double-line-klusons.jpg';
import logo from './assets/logos/2000-gibson-logo-modern-logo.jpg';
import pickups from './assets/blog/gibson-paf-patent-number-pickup-guide/gibson-paf-sticker-oxidized-solder-joints.jpg';
import neck from './assets/features-hardware/Gibson-one-piece-mahogany-neck.jpg';
import volute from './assets/features-hardware/gibson-sg-custom-volute-1972-scaled.jpg';
import bridge from './assets/features-hardware/gibson-es-335-tune-o-matic-and-stop-bar-tailpiece-scaled.jpg';
import cases from './assets/blog/1956-les-paul-goldtop-authentication-guide/1956-gibson-lifton-california-girl-case-1024x683.jpg';
import physical from './assets/features-hardware/gibson-nickel-hardware-1962-gibson-sg-standard-scaled.jpg';
import lesPaul from './assets/les-paul-family/1954-les-paul-goldtop.jpg';
import sg from './assets/sg-family/late-1960s-sg-standard-large-pickguard.jpg';
import es345 from './assets/es-family/1963-es-345-sunburst.jpg';
import es330 from './assets/es-330/1965-es-330-cherry.jpg';
import moreModels from './assets/blog/gibson-j200-model-history-authentication-guide/1986-j200-ebony-full-front.jpg';

// One photo per cross-check guide, shared by the lookup's result cards and the Cross-Check section, so a guide
// shows the same picture in both places.
export const partPhotos: Record<string, ImageMetadata> = { pots, knobs, tuners, logo, pickups, neck, volute, bridge, cases, physical };
export const modelPhotos: Record<string, ImageMetadata> = { lesPaul, sg, es345, es330, moreModels };
