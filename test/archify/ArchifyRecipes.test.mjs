import test from 'node:test';
import assert from 'node:assert/strict';
import { scenarioRecipes, scenarioDefaults, listScenarioRecipes, getScenarioRecipe, recommendScenario } from '../../jam-archify/assets/scenario-recipes.mjs';

test('all seventeen upstream business scenarios retain their distinct question and diagram type', () => {
    assert.deepEqual(listScenarioRecipes().map(({ id, type }) => [id, type]), [
        ['system-overview', 'architecture'], ['deployment-ownership', 'architecture'],
        ['agent-tool-call', 'workflow'], ['delivery-workflow', 'workflow'], ['incident-runbook', 'workflow'],
        ['api-request', 'sequence'], ['async-roundtrip', 'sequence'],
        ['data-lineage', 'dataflow'], ['event-stream', 'dataflow'],
        ['object-lifecycle', 'lifecycle'], ['deployment-lifecycle', 'lifecycle'],
        ['database-schema', 'erd'], ['payment-modules', 'class'], ['platform-hierarchy', 'tree'],
        ['incident-timeline', 'timeline'], ['checkout-timings', 'waterfall'], ['layout-repair', 'architecture']
    ]);
    for (const locale of ['en', 'zh-CN']) {
        for (const recipe of listScenarioRecipes(locale)) {
            assert.ok(recipe.question && recipe.useWhen && recipe.avoidWhen && recipe.include.length && recipe.prompt);
            assert.match(recipe.prompt, /JAML/);
        }
    }
});

test('recommendations distinguish deployment placement, delivery actions and durable release states', () => {
    assert.equal(recommendScenario('production deployment topology, VPC and resource ownership').recommendation.id, 'deployment-ownership');
    assert.equal(recommendScenario('CI/CD pull request staging and release workflow').recommendation.id, 'delivery-workflow');
    assert.equal(recommendScenario('deployment lifecycle, approval status, rollback state').recommendation.id, 'deployment-lifecycle');
    assert.equal(recommendScenario('事故处置 Runbook、排障和升级响应').recommendation.id, 'incident-runbook');
    assert.equal(recommendScenario('事件流，消费者组，Kafka 拓扑与死信').recommendation.id, 'event-stream');
});

test('scenario suggestions never enable motion or change the native default preset', () => {
    assert.deepEqual(scenarioDefaults, { preset: 'classic', motion: 'static', subtitle: false });
    const _recipe = getScenarioRecipe('deployment-ownership');
    assert.equal(_recipe.suggestions.preset, 'blueprint');
    assert.equal(_recipe.suggestions.motion, 'trace');
    assert.equal(_recipe.defaults.preset, 'classic');
    assert.equal(_recipe.defaults.motion, 'static');
    assert.throws(() => { scenarioRecipes[0].en.include.push('invented fact'); }, TypeError);
});

test('standalone prompts in either language make states, branches, mechanisms and counts conditional on known facts', () => {
    for (const locale of ['en', 'zh-CN']) {
        for (const recipe of listScenarioRecipes(locale)) {
            for (const prompt of [recipe.prompt, recipe.descriptionPrompt].filter(Boolean)) {
                assert.match(prompt, locale === 'en' ? /^Use only supplied or repository-verified facts\./ : /^只使用用户提供或经仓库验证的事实。/);
                assert.match(prompt, locale === 'en' ? /candidate to confirm, not a fact to invent/ : /待确认的候选项，不是需要编造的事实/);
                assert.match(prompt, locale === 'en' ? /even when it has fewer items/ : /即使实际项目更少/);
            }
        }
    }
});

test('unknown intent gets an honest low-confidence fallback and known IDs select exact scenarios', () => {
    assert.equal(recommendScenario('not enough facts').confidence, 'low');
    assert.equal(recommendScenario('not enough facts').recommendation.id, 'system-overview');
    for (const recipe of scenarioRecipes) {
        const _result = recommendScenario(recipe.id);
        assert.equal(_result.recommendation.id, recipe.id);
        assert.equal(_result.confidence, 'high');
    }
    assert.throws(() => getScenarioRecipe('fictional'), /Unknown/);
});
