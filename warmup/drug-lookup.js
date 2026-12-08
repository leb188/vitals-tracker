import dayjs from 'dayjs';

const drugName = process.argv[2]?.trim();

if (!drugName) {
  console.error('Usage: node drug-lookup.js <generic-drug-name>');
  process.exit(1);
}

const url = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:${encodeURIComponent(drugName)}&limit=3`;

try {
  const res = await fetch(url);

  if (res.status === 404) {
    console.log(`No FDA drug labels found matching "${drugName}".`);
    process.exit(0);
  }

  if (!res.ok) {
    throw new Error(`openFDA request failed (${res.status} ${res.statusText})`);
  }

  const data = await res.json();
  const results = data.results ?? [];

  if (results.length === 0) {
    console.log(`No FDA drug labels found matching "${drugName}".`);
    process.exit(0);
  }

  results.forEach((item, index) => {
    const brandName = item.openfda?.brand_name?.[0] ?? 'Unknown Brand';
    const rawDate = item.effective_time ?? '';
    const formattedDate = rawDate
      ? dayjs(rawDate, 'YYYYMMDD').format('MMM D, YYYY')
      : 'Unknown Date';
    const rawIndications = item.indications_and_usage?.[0] ?? 'No indications listed.';
    const snippet = rawIndications.replace(/\s+/g, ' ').trim().slice(0, 90);

    console.log(`\nResult ${index + 1}:`);
    console.log(`  Brand Name:  ${brandName}`);
    console.log(`  Label Date:  ${formattedDate}`);
    console.log(`  Indications: ${snippet}${rawIndications.length > 90 ? '...' : ''}`);
  });
} catch (err) {
  console.error(`Error looking up "${drugName}": ${err.message}`);
  process.exit(1);
}