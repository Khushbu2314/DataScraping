# Copilot Instructions for DataScraping Project

## Project Overview
This project is a Python-based web scraping system focused on extracting business data from Justdial and storing it in a MySQL database. The workflow is split into two main scripts:
- `j_scrapdata copy.py`: Scrapes business listings from Justdial for a set of cities and keywords, saving company name, phone, email, URL, location, service, and website to the `web_data` table.
- `real_web.py`: Enriches the scraped data by extracting company websites and emails from the Justdial URLs and updates the database.

## Data Flow & Architecture
- **Input Data**: Cities and keywords are loaded from the `city` and `keyword` tables (see `data_city.sql` and `data_keyword.sql`).
- **Scraping**: For each city/keyword/page, Justdial listings are scraped. Each listing's details are parsed and inserted into the `web_data` table (see `data_web_data.sql` for schema).
- **Enrichment**: The `real_web.py` script fetches additional website/email info for each company and updates the database.
- **Database**: All data is stored in a local MySQL database named `data`.

## Key Files & Tables
- `j_scrapdata copy.py`: Main scraper, inserts new records.
- `real_web.py`: Post-processing/enrichment, updates records.
- `data_web_data.sql`, `data_city.sql`, `data_keyword.sql`: MySQL table schemas and sample data.

## Developer Workflows
- **Setup**: Ensure MySQL is running and the `data` database is created with the provided SQL files.
- **Run Scraper**: Execute `j_scrapdata copy.py` to populate the database.
- **Enrich Data**: Run `real_web.py` to update website and email fields.
- **Dependencies**: Install required Python packages: `mysql-connector-python`, `requests`, `beautifulsoup4`.

## Project Conventions
- Use `INSERT IGNORE` to avoid duplicate company/phone entries.
- Use `UPDATE` to enrich existing records, not to overwrite core scraped data.
- All HTTP requests use a custom User-Agent header to avoid blocks.
- Sleep between requests to avoid rate-limiting.
- Emails/websites are extracted from both JSON-LD and HTML content.

## Examples
- To add a new city/keyword, insert into the `city` or `keyword` table and rerun the scraper.
- To change the scraping depth, adjust the `max_pages` parameter in `scrape_justdial()`.

## Integration Points
- MySQL database connection details are hardcoded; update as needed for your environment.
- No external APIs beyond Justdial web scraping.

---
For further details, see the code in `j_scrapdata copy.py` and `real_web.py`.