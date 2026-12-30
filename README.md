This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Your Exact Date (`/exact-date`)

Turns one date and one place into a print-ready PDF or PNG: real daylight and hourly temperature, news from that day, the US number one, the moon, people born that day and, for US places up to 1963, links to scanned local front pages.

| Part | Source | Range | Licence to respect |
| --- | --- | --- | --- |
| Weather, daylight, place search | Open-Meteo, live | from 1940 | CC BY 4.0. **The free hosts are for non-commercial use.** Set `OPEN_METEO_API_KEY` before selling prints. |
| Events and birthdays | Wikipedia dump of Nov 2023, bundled in `public/exact-date` | 1900 to 2023 | CC BY-SA 4.0. Keep the credit line on the print. |
| US number one | Billboard Hot 100 history dataset on Hugging Face | Aug 1958 to Nov 2021 | Dataset states CC BY 4.0 |
| Local front pages | Library of Congress, live | up to 1963, US only | Linked for reference, never placed on the print |

Names, messages and times stay in the browser. Only the date and place reach the server.

Rebuild the bundled data (needs Python and `duckdb`; takes several minutes):

```bash
seq 0 40 | xargs -P 4 -I{} python3 scripts/exact-date/extract_dump.py {} /tmp/dump
```

```bash
curl -L -o /tmp/charts.parquet https://huggingface.co/datasets/open-data-benchmarks/billboard-hot-100-weekly-charts-dataset/resolve/main/data/charts.parquet
```

```bash
python3 scripts/exact-date/build_data.py /tmp/dump /tmp/charts.parquet public/exact-date
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
