import { describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';
import { absolutizeLinks, htmlToText, linkItem, textResponse } from '@/lib/llms';
import { deviceConfigSections, deviceStateLabel } from '@/lib/devicecontent';
import type { DeviceDefinition } from '@/lib/devicedb';
import fs from 'fs';
import path from 'path';
import devices from '@/devicesdb/devices.json';
import sonoffTrvzb from '@/devicesdb/sonoff-trvzb/config.json';

/** Translation stub returning the key, followed by the interpolated values */
const t = ((key: string, options?: Record<string, unknown>) => options ? `${key} ${JSON.stringify(options)}` : key) as unknown as TFunction;

describe('absolutizeLinks', () => {
    it('prefixes site-relative links with the site URL', () => {
        expect(absolutizeLinks('See [docs](/en/docs/self-regulation/#direct) and [TRV](/fr/devices/trv-no-valve/).', 'https://example.org'))
            .toBe('See [docs](https://example.org/en/docs/self-regulation/#direct) and [TRV](https://example.org/fr/devices/trv-no-valve/).');
    });

    it('keeps absolute and protocol-relative links', () => {
        const md = '[a](https://github.com/x) [b](//cdn.example.org/img.png) [c](#anchor)';
        expect(absolutizeLinks(md, 'https://example.org')).toBe(md);
    });
});

describe('htmlToText', () => {
    it('turns paragraphs into plain text', () => {
        expect(htmlToText('<p>First sentence.</p><p>Second &amp; last.</p>')).toBe('First sentence. Second & last.');
    });

    it('removes nested and escaped tags', () => {
        expect(htmlToText('<<b>script>alert(1)<</b>/script> &lt;i&gt;text')).not.toMatch(/<\/?[a-z]/i);
    });

    it('removes i18next Trans placeholders', () => {
        expect(htmlToText('by <0>jmcollin78</0>')).toBe('by jmcollin78');
    });
});

describe('linkItem', () => {
    it('formats a llms.txt list item', () => {
        expect(linkItem('Title', 'https://example.org/')).toBe('- [Title](https://example.org/)');
        expect(linkItem('Title', 'https://example.org/', 'notes')).toBe('- [Title](https://example.org/): notes');
    });
});

describe('textResponse', () => {
    it('collapses blank lines and sets the content type', async () => {
        const response = textResponse('# Title\n\n\n\nBody\n\n', 'text/markdown');
        expect(response.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
        expect(await response.text()).toBe('# Title\n\nBody\n');
    });
});

describe('deviceConfigSections', () => {
    it('describes an over_climate valve with direct valve control', () => {
        const sections = deviceConfigSections((sonoffTrvzb as DeviceDefinition).config, t);
        expect(sections.map(s => s.title)).toEqual(['conf.step1.title', 'conf.step2.title', 'conf.step3.title', 'conf.mandatory.title']);
        expect(sections[0].paragraphs).toEqual(['conf.step1.section', 'conf.step1.over_climate']);
        expect(sections[2].items).toEqual(['conf.step3.over_climate', 'conf.step3.use_regulation']);
    });

    it('adds the temperature step and TPI delays when configured', () => {
        const sections = deviceConfigSections({
            thermostat_type: 'thermostat_over_switch',
            underlying_entity_ids: [],
            step_temperature: 0.5,
            minimal_activation_delay: 30,
        }, t);
        expect(sections[1].items).toContain('conf.step2.step_temperature {"step":0.5}');
        expect(sections[3].title).toBe('conf.step4.title');
        expect(sections[3].items).toEqual(['conf.step4.activation_delay {"delay":30}']);
    });

    describe('mandatory sections', () => {
        const mandatoryItems = (config: DeviceDefinition['config']) =>
            deviceConfigSections(config, t).find(s => s.title === 'conf.mandatory.title')!.items;
        const base = ['conf.mandatory.main', 'conf.mandatory.type', 'conf.mandatory.advanced'];
        const device = (slug: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'devicesdb', slug, 'config.json'), 'utf8')).config as DeviceDefinition['config'];

        it.each(['over-switch', 'moes-rp5z', 'pilot-wire-module'])('adds TPI for the over_switch device %s', slug => {
            expect(mandatoryItems(device(slug))).toEqual([...base, 'conf.mandatory.tpi']);
        });

        it('adds TPI for an over_valve device', () => {
            expect(mandatoryItems(device('over-valve'))).toEqual([...base, 'conf.mandatory.tpi']);
        });

        it.each(['sonoff-trvzb', 'sonoff-trv-zbt', 'bosch-bth-ra', 'eurotronic-comet'])('adds TPI and valve regulation for the direct valve control device %s', slug => {
            expect(mandatoryItems(device(slug))).toEqual([...base, 'conf.mandatory.tpi', 'conf.mandatory.valve_regulation']);
        });

        it('adds TPI when the device has a minimal delay', () => {
            expect(mandatoryItems({ thermostat_type: 'thermostat_over_climate', underlying_entity_ids: [], minimal_activation_delay: 30 })).toEqual([...base, 'conf.mandatory.tpi']);
        });

        it('adds neither TPI nor valve regulation to an over_climate device without direct valve control', () => {
            expect(mandatoryItems({ thermostat_type: 'thermostat_over_climate', underlying_entity_ids: ['climate.*'], auto_regulation_mode: 'auto_regulation_none' })).toEqual(base);
        });
    });
});

describe('quirk steps', () => {
    const config = (sonoffTrvzb as DeviceDefinition).config;

    it('adds the plugin installation and quirk selection steps when a quirk is defined', () => {
        const sections = deviceConfigSections(config, t, 'sonoff_trvzb');
        expect(sections.map(s => s.title)).toEqual([
            'conf.step1.title', 'conf.step2.title', 'conf.step3.title', 'conf.mandatory.title', 'conf.quirk_install.title', 'conf.quirk_select.title',
        ]);
        expect(sections[5].items).toContain('conf.quirk_select.task2 {"quirk":"sonoff_trvzb"}');
    });

    it('links the plugin installation to the Marketplace with a My Home Assistant button', () => {
        const install = deviceConfigSections(config, t, 'sonoff_trvzb')[4];
        expect(install.badge?.href).toBe('https://my.home-assistant.io/redirect/marketplace_repository/?owner=bontiv&repository=vtherm_quirks&category=integration');
        expect(install.badge?.src).toBe('https://my.home-assistant.io/badges/marketplace_repository.svg');
        expect(install.items.join(' ')).not.toMatch(/hacs/i);
    });

    it('adds no quirk step without quirk', () => {
        const titles = deviceConfigSections(config, t).map(s => s.title);
        expect(titles.some(title => title.startsWith('conf.quirk'))).toBe(false);
    });
});

describe('deviceStateLabel', () => {
    it('adds "via a quirk" to the community state of a device with a quirk', () => {
        expect(deviceStateLabel('community', t, 'eurotronic_spzb0001')).toBe('states_quirk.community');
    });

    it('adds "via a quirk" to the supported and partial states of a device with a quirk', () => {
        expect(deviceStateLabel('supported', t, 'sonoff_trvzb')).toBe('states_quirk.supported');
        expect(deviceStateLabel('partially', t, 'sonoff_trvzb')).toBe('states_quirk.partially');
    });

    it('keeps the plain title without quirk, and for the other states', () => {
        expect(deviceStateLabel('supported', t)).toBe('states.supported');
        expect(deviceStateLabel('community', t)).toBe('states.community');
        expect(deviceStateLabel('unsupported', t, 'sonoff_trvzb')).toBe('states.unsupported');
    });
});

describe('devicesdb config.json files', () => {
    const root = path.join(process.cwd(), 'devicesdb');
    const read = (slug: string) => JSON.parse(fs.readFileSync(path.join(root, slug, 'config.json'), 'utf-8')) as DeviceDefinition;

    it('has a config.json for every slug of devices.json', () => {
        for (const slug of new Set(devices.map(device => device.slug))) {
            expect(fs.existsSync(path.join(root, slug, 'config.json')), slug).toBe(true);
        }
    });

    it('has a non-empty string quirk or no quirk at all', () => {
        for (const slug of new Set(devices.map(device => device.slug))) {
            const { quirk } = read(slug);
            if (quirk !== undefined) {
                expect(typeof quirk, slug).toBe('string');
                expect(quirk.trim().length, slug).toBeGreaterThan(0);
            }
        }
    });

    it('declares the quirk in the JSON schema', () => {
        const schema = JSON.parse(fs.readFileSync(path.join(root, 'config.schema.json'), 'utf-8'));
        expect(schema.properties.quirk).toMatchObject({ type: 'string', minLength: 1 });
        expect(schema.required).not.toContain('quirk');
    });
});
