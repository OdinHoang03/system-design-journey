import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import data from '../data/journey/timeline.json';
import i18n from '../data/journey/i18n.json';
import {localize, monthChart, foldyChart} from '../journey/storyHtml.mjs';
import '../css/journey.css';

/** Charts of the journey story, reused inside the blog post. kind: 'months' | 'foldy' */
export default function JourneyChart({kind = 'months'}) {
  const {i18n: ctx} = useDocusaurusContext();
  const lang = ctx.currentLocale.startsWith('zh') ? 'zh' : ctx.currentLocale === 'en' ? 'en' : 'vi';
  const d = localize(data, i18n, lang);
  const html = kind === 'foldy' ? foldyChart(d.foldy_by_project, d.ui, lang) : monthChart(d.series, d.ui, lang);
  return <div className="jr jr-embed" dangerouslySetInnerHTML={{__html: html}} />;
}
