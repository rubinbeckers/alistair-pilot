<script lang="ts">
  interface Props {
    expression: string;
    result: string;
    isError: boolean;
  }

  let { expression, result, isError }: Props = $props();
</script>

<!-- No role="alert" on the error variant: the calculator's announcer already
     speaks the message, and a second live region would say it twice. -->
<div class="display" class:display--error={isError} data-testid="calculator.display">
  <div class="display__expr" data-testid="calculator.expression"><span dir="ltr">{expression}</span></div>
  <div class="display__result" data-testid="calculator.result" style:--result-chars={result.length}>{result}</div>
</div>
