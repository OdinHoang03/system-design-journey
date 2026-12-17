import React, {useEffect} from 'react';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import data from '../data/journey/timeline.json';
import i18n from '../data/journey/i18n.json';
import {localize, storyHtml, enhanceSource} from '../journey/storyHtml.mjs';
import '../css/journey.css';

export default function Story() {
  const {i18n: ctx} = useDocusaurusContext();
  const lang = ctx.currentLocale.startsWith('zh') ? 'zh' : ctx.currentLocale === 'en' ? 'en' : 'vi';
  const blogHref = useBaseUrl('/blog/hai-nam-nhin-lai');
  const imgBase = useBaseUrl('/img/journey/');
  const d = localize(data, i18n, lang);
  useEffect(() => {
    // eslint-disable-next-line no-new-func
    new Function(enhanceSource)();
  }, []);
  return (
    <Layout title={d.ui.page_title} description={d.ui.page_desc}>
      <div dangerouslySetInnerHTML={{__html: storyHtml(d, {blogHref, img: (n) => `${imgBase}${n}.jpg`})}} />
    </Layout>
  );
}
