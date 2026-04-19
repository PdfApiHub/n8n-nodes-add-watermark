import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeApiError, NodeOperationError } from 'n8n-workflow';
import { description, execute } from './actions/addWatermark';

export class AddWatermark implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Add Watermark',
		name: 'addWatermark',
		icon: { light: 'file:../../icons/light.svg', dark: 'file:../../icons/dark.svg' },
		group: ['transform'],
		version: 1,
		description: 'Add text or image watermarks to PDF files using PDF API Hub',
		defaults: { name: 'Add Watermark' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'pdfapihubApi', required: true }],
		usableAsTool: true,
		properties: description.map(p => {
			// Remove displayOptions.show.operation since this is a single-operation node
			const { displayOptions, ...rest } = p;
			if (displayOptions?.show?.operation) {
				const { operation, ...otherShow } = displayOptions.show;
				const newDisplayOptions = Object.keys(otherShow).length > 0
					? { ...displayOptions, show: otherShow }
					: displayOptions.hide ? { hide: displayOptions.hide } : undefined;
				if (displayOptions.hide && Object.keys(otherShow).length > 0) {
					return { ...rest, displayOptions: { show: otherShow, hide: displayOptions.hide } };
				}
				return newDisplayOptions ? { ...rest, displayOptions: newDisplayOptions } : rest;
			}
			return p;
		}),
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		for (let i = 0; i < items.length; i++) {
			try {
				await (execute as Function).call(this, i, returnData, 'addWatermark');
			} catch (error) {
				if (this.continueOnFail()) {
					const message = error instanceof Error ? error.message : 'Unknown error';
					returnData.push({ json: { error: message }, pairedItem: { item: i } });
				} else if (error instanceof NodeApiError) {
					throw error;
				} else {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
			}
		}
		return [returnData];
	}
}
