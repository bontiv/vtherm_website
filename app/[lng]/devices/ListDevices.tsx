'use client';

import { InformationCircleIcon, ShoppingCartIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { LinkLocale } from "@/components/LinkLocale";
import { useT } from "@/app/i18n/client";
import { Button } from "@/components/ui/Button";
import { replaceUrl, subscribeToLocation } from "@/lib/location";
import { SupportState } from "@/components/devices/SupportState";
import { brandChips, countByState, DEVICE_STATES, deviceKey, deviceStateLabel, groupByState, type DeviceState } from "@/lib/devices-list";

type AffiliateLinks = {
    fr?: string,
    de?: string,
    en?: string
}

type DeviceSpec = {
    manufacturer: string,
    model: string,
    slug: string,
    state: string,
    img: string,
    title?: string,
    type: string,
    affiliate?: AffiliateLinks
}

const DeviceRow: React.FC<{ device: DeviceSpec }> = ({ device }) => {
    const { t } = useT('devices')
    const lng = useParams()?.lng
    const affiliateUrl = typeof lng === 'string' ? device.affiliate?.[lng as keyof AffiliateLinks] : undefined
    const state = device.state as DeviceState
    const deviceName = device.title ? device.title : `${device.manufacturer} - ${device.model}`

    // One markup, two layouts. Below md: a compact row (photo left, state badge and text right, buy link at the right edge).
    // From md: an image-first tile in a grid. The `li` and the link are subgrids over four shared rows (photo, title,
    // brand and type, buy), so photos, titles and buy links line up across a grid row, and a row that no tile fills
    // (no buy link, one-line titles) has no height. The state is an icon on the photo from md (the group heading
    // says the word); its word stays in the link for assistive technology, after the name.
    // The photo is decorative (alt=""): the name is in the same link. The buy link is a separate target because an
    // `a` cannot contain an `a`.
    return <li className="flex items-center border-b border-border md:grid md:row-span-4 md:grid-rows-subgrid md:gap-y-0 md:items-stretch md:rounded-lg md:border">
        <LinkLocale href={`/devices/${device.slug}/`} className="grow min-w-0 w-full flex items-center gap-3 px-2 py-1.5 pointer-coarse:min-h-11 md:relative md:grid md:items-start md:row-span-3 md:grid-rows-subgrid md:gap-y-2 md:rounded-lg md:p-3 hover:bg-chrome-50 dark:hover:bg-chrome-900">
            <span className="h-18 w-18 md:h-auto md:w-full md:aspect-[4/3] shrink-0 rounded bg-white dark:bg-slate-200 border border-border">
                <Image className="h-full w-full object-contain dark:mix-blend-multiply" src={device.img} alt="" width={336} height={252} sizes="(min-width: 768px) 336px, 72px" />
            </span>
            <span className="grow min-w-0 flex flex-col gap-1 md:contents">
                {/* shortcut: a name longer than two lines is cut in the tile (the detail page has it whole), upgrade if a device needs more. */}
                <span className="block font-semibold text-foreground md:line-clamp-2">{deviceName}</span>
                <span className="block text-sm text-foreground-muted md:line-clamp-2">{device.manufacturer} &middot; {t('types.' + device.type)}</span>
                <span className="order-first flex md:absolute md:top-5 md:left-5"><SupportState state={state} t={t} iconOnlyFromMd /></span>
            </span>
        </LinkLocale>
        <div data-slot="buy" className="shrink-0">
            {affiliateUrl && <a href={affiliateUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 px-2 py-2 min-h-6 min-w-6 pointer-coarse:min-h-11 pointer-coarse:min-w-11 md:mx-3 md:mb-2 text-sm font-semibold text-link hover:underline">
                <ShoppingCartIcon className="w-5 h-5" aria-hidden="true" />
                <span className="sr-only md:not-sr-only">{t('buy')}</span>
                <span className="sr-only">{deviceName}</span>
            </a>}
        </div>
    </li>
}

const deviceStates: string[] = [...DEVICE_STATES];
const deviceTypes = ['trv', 'climate', 'electric', 'sensor'];

interface Filters {
    manufacturer: string,
    model: string,
    state: string,
    type: string
}

type TextFilters = Pick<Filters, 'manufacturer' | 'model'>;

// Unknown values are ignored, so that a hand-edited or outdated link still shows a valid page.
const parseFilters = (search: string): Filters => {
    const params = new URLSearchParams(search);
    const state = params.get('state') ?? '';
    const type = params.get('type') ?? '';
    return {
        manufacturer: params.get('manufacturer') ?? '',
        model: params.get('model') ?? '',
        state: deviceStates.includes(state) ? state : '',
        type: deviceTypes.includes(type) ? type : '',
    };
};

// Empty filters are left out and parameters keep the form order, so that a given selection always gives the same URL.
const serializeFilters = (filters: Filters): string => {
    const params = (['manufacturer', 'model', 'state', 'type'] as const)
        .filter(name => filters[name] !== '')
        .map(name => `${name}=${encodeURIComponent(filters[name])}`);
    return params.length > 0 ? `?${params.join('&')}` : '';
};

// The filters are kept in the query string (e.g. ?state=supported&type=trv) so that a selection can be shared.
// Changes are applied to the filters currently in the URL rather than to a render-time copy,
// so that a delayed update (the text inputs) does not revert a filter changed in the meantime.
const updateFilters = (changes: Partial<Filters>) =>
    replaceUrl(window.location.pathname + serializeFilters({ ...parseFilters(window.location.search), ...changes }) + window.location.hash);

const ListDevices: React.FC<{ devices: DeviceSpec[] }> = ({ devices }) => {
    const search = useSyncExternalStore(subscribeToLocation, () => window.location.search, () => '');
    const filters = useMemo(() => parseFilters(search), [search]);

    // The text inputs are filtered on immediately but written to the URL once typing pauses,
    // as browsers throttle replaceState. They follow the URL when it is changed from elsewhere.
    const [text, setText] = useState<TextFilters>({ manufacturer: filters.manufacturer, model: filters.model });
    const [urlText, setUrlText] = useState<TextFilters>(text);
    if (filters.manufacturer !== urlText.manufacturer || filters.model !== urlText.model) {
        const next = { manufacturer: filters.manufacturer, model: filters.model };
        setUrlText(next);
        setText(next);
    }

    useEffect(() => {
        if (text.manufacturer === filters.manufacturer && text.model === filters.model) {
            return;
        }
        const timer = setTimeout(() => updateFilters(text), 300);
        return () => clearTimeout(timer);
    }, [text, filters.manufacturer, filters.model]);

    const user_filter = { ...filters, ...text };

    const shown = devices.filter(x =>
        (user_filter.manufacturer.length == 0 || x.manufacturer.toLowerCase().includes(user_filter.manufacturer.toLowerCase()))
        && (user_filter.model.length == 0 || x.model.toLowerCase().includes(user_filter.model.toLowerCase()))
        && (user_filter.state.length == 0 || x.state == user_filter.state)
        && (user_filter.type.length == 0 || x.type == user_filter.type)
    )

    const [showMore, setShowMore] = useState(false);
    // Counts and chips come from the whole list, not from the filtered one, so a toggle shows what it would give.
    const stateCounts = useMemo(() => countByState(devices), [devices]);
    const chips = useMemo(() => brandChips(devices), [devices]);
    // The state toggles are always visible; the badge of the disclosure counts the filters it hides.
    const activeCount = [user_filter.manufacturer, user_filter.model, user_filter.type].filter(v => v !== '').length;

    const { t } = useT('devices')

    return <div>
        <div className="pointer-coarse:[&_input]:min-h-11 pointer-coarse:[&_select]:min-h-11 flex flex-col gap-2">
            <div role="group" aria-label={t('filters.states')} className="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
                {DEVICE_STATES.map(state => <Button key={state} size="sm" variant={filters.state === state ? 'primary' : 'secondary'} aria-pressed={filters.state === state} onClick={() => updateFilters({ state: filters.state === state ? '' : state })}>
                    {deviceStateLabel(state, t)}&nbsp;{stateCounts[state]}
                </Button>)}
            </div>
            <Button size="sm" variant="secondary" className="md:hidden self-start" aria-expanded={showMore} aria-controls="devices-more-filters" onClick={() => setShowMore(!showMore)}>
                {t('filters.toggle')}{activeCount > 0 && <>&nbsp;({t('filters.active', { count: activeCount })})</>}
            </Button>
            <div id="devices-more-filters" className={`${showMore ? 'flex' : 'hidden'} md:flex flex-col gap-2`}>
                <div role="group" aria-label={t('filters.brands')} className="flex flex-wrap gap-2">
                    {chips.map(({ brand, count }) => {
                        const pressed = user_filter.manufacturer.toLowerCase() === brand.toLowerCase();
                        return <Button key={brand} size="sm" variant={pressed ? 'primary' : 'secondary'} className={pressed ? '' : 'border-border! text-foreground! hover:bg-chrome-100! dark:hover:bg-chrome-900!'} aria-pressed={pressed} onClick={() => updateFilters({ manufacturer: pressed ? '' : brand })}>
                            {brand}&nbsp;{count}
                        </Button>;
                    })}
                </div>
                <form className="bg-slate-200 dark:bg-vtherm-primary px-2 py-2 rounded text-gray-500 dark:text-vtherm-light flex gap-2 flex-wrap" onSubmit={(evt) => evt.preventDefault()}>
                    <input name="manufacturer" value={text.manufacturer} onChange={(evt) => setText({ ...text, manufacturer: evt.target.value })} type="text" aria-label={t('manufacturer')} className="bg-slate-50 dark:bg-vtherm-secondary/60 flex-1 px-2 py-1 placeholder:text-slate-500 dark:placeholder:text-slate-300" placeholder={t('manufacturer')} />
                    <input name="model" value={text.model} onChange={(evt) => setText({ ...text, model: evt.target.value })} type="text" aria-label={t('model')} className="bg-slate-50 dark:bg-vtherm-secondary/60 flex-1 px-2 py-1 placeholder:text-slate-500 dark:placeholder:text-slate-300" placeholder={t('model')} />
                    <select name="type" aria-label={t('type_label')} value={filters.type} onChange={(evt) => updateFilters({ type: evt.target.value })} className="bg-slate-50 dark:bg-vtherm-secondary/60 flex-1 px-2 py-1">
                        <option value=''>{t('all-types')}</option>
                        <option value='trv'>{t('types.trv')}</option>
                        <option value='climate'>{t('types.climate')}</option>
                        <option value='electric'>{t('types.electric')}</option>
                        <option value='sensor'>{t('types.sensor')}</option>
                    </select>
                </form>
            </div>
        </div>
        {/* One live region: it says the count, or that nothing matches. */}
        <p role="status" className="mt-4 text-foreground-muted">{shown.length === 0 ? t('list.empty') : t('list.results', { count: shown.length })}</p>
        {shown.length === 0 && <div className="my-6 flex flex-col items-start gap-3">
            <Button variant="secondary" onClick={() => { setText({ manufacturer: '', model: '' }); updateFilters({ manufacturer: '', model: '', state: '', type: '' }); }}>{t('list.reset')}</Button>
        </div>}
        {groupByState(shown).filter(group => group.devices.length > 0).map(group => <section key={group.state} aria-labelledby={`state-${group.state}`} className="mt-4">
            <h2 id={`state-${group.state}`}>{deviceStateLabel(group.state, t)} <span className="font-normal text-foreground-muted">&middot; {t('list.group_count', { count: group.devices.length })}</span></h2>
            <p className="mb-2 text-foreground-muted line-clamp-2 md:line-clamp-none">{t('status.descriptions.' + group.state)}</p>
            <ul className="border-t border-border md:border-t-0 md:grid md:grid-cols-2 md:gap-x-4 md:gap-y-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {group.devices.map(x => <DeviceRow key={deviceKey(x)} device={x} />)}
            </ul>
        </section>)}
        <div className="bg-sky-100 dark:bg-vtherm-tertiary dark:text-vtherm-light dark:[--focus-ring:var(--color-white)] my-6 rounded-2xl text-blue-900 px-6 py-3 flex flex-col gap-6 md:flex-row items-center">
            <div className="flex items-center py-3 gap-6">
                <InformationCircleIcon className="h-8 min-w-8" aria-hidden="true" />
                <p>{t('notice')}</p>
            </div>
            <Button variant="secondary" className="text-nowrap" href="https://github.com/bontiv/vtherm-website/issues/new?template=new_device.yml" localized={false} target="_blank">{t('contributing')}</Button>
        </div>
    </div>
}

export default ListDevices;
