<script lang="ts">
  import { KEY_NAME, type CalcKey } from '../calc/keys';

  interface Props {
    key: CalcKey;
    label: string;
    variant?: 'digit' | 'fn' | 'op' | 'eq';
    /** Operators only: whether the operator waits for its second number. */
    selected?: boolean;
    onpress: (key: CalcKey) => void;
  }

  let { key, label, variant = 'digit', selected = false, onpress }: Props = $props();
</script>

<button
  class="key"
  class:key--fn={variant === 'fn'}
  class:key--op={variant === 'op'}
  class:key--eq={variant === 'eq'}
  type="button"
  data-testid="calculator.key.{key}"
  aria-label={KEY_NAME[key]}
  aria-pressed={variant === 'op' ? (selected ? 'true' : 'false') : undefined}
  onclick={() => onpress(key)}>{label}</button
>
