import React from 'react';
import data from '../data/journey/timeline.json';
import {monthChart, foldyChart} from '../journey/storyHtml.mjs';
import '../css/journey.css';

/** Charts of the journey story, reused inside the blog post. kind: 'months' | 'foldy' */
export default function JourneyChart({kind = 'months'}) {
  const html = kind === 'foldy' ? foldyChart(data.foldy_by_project) : monthChart(data.series);
  return <div className="jr" dangerouslySetInnerHTML={{__html: html}} />;
}
